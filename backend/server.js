const express = require('express');
const cors = require('cors');
const db = require('./db');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();
const PORT = 5000;

// IMAGE STORAGE
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' +
            Math.round(Math.random() * 1000000000) +
            path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({ storage: storage });

// MIDDLEWARE
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// HOME ROUTE
app.get('/', (req, res) => {
    res.send('Welcome to Nestora Backend!');
});

// CITIES ROUTE
app.get('/cities', (req, res) => {
    db.query('SELECT * FROM cities', (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

// SIGNUP ROUTE
app.post('/signup', (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Please fill all fields.' });
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: 'Password must be at least 6 characters.'
        });
    }

    db.query('SELECT * FROM users WHERE email = ?', [email], (err, result) => {
        if (err) return res.status(500).json({ message: 'Database error.' });

        if (result.length > 0) {
            return res.status(409).json({
                message: 'Email already registered.'
            });
        }

        bcrypt.hash(password, 10, (err, hashedPassword) => {
            if (err) {
                return res.status(500).json({
                    message: 'Password encryption failed.'
                });
            }

            db.query(
                'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
                [name, email, hashedPassword, 'user'],
                (err, result) => {
                    if (err) {
                        return res.status(500).json({
                            message: 'Signup failed.'
                        });
                    }

                    res.status(201).json({
                        message: 'Account created successfully!',
                        user: {
                            id: result.insertId,
                            name,
                            email,
                            role: 'user'
                        }
                    });
                }
            );
        });
    });
});

// ADD PROPERTY
app.post('/properties', (req, res) => {
    const {
        title, description, price, property_type, address,
        city_id, bedrooms, bathrooms, area, area_unit
    } = req.body;

    const sql = `
        INSERT INTO properties
        (title, description, price, property_type, address,
        city_id, bedrooms, bathrooms, area, area_unit)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        title, description, Number(price), property_type, address,
        Number(city_id), Number(bedrooms), Number(bathrooms),
        Number(area), area_unit
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.log('DATABASE ERROR:', err);
            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
            message: 'Property added successfully!',
            id: result.insertId
        });
    });
});

// SAVE PROPERTY AMENITIES
app.post('/properties/:id/amenities', (req, res) => {
    const propertyId = req.params.id;
    const { amenities } = req.body;

    if (!Array.isArray(amenities)) {
        return res.status(400).json({ error: 'Invalid amenities' });
    }

    if (amenities.length === 0) {
        return res.json({ message: 'No amenities selected' });
    }

    const values = amenities.map(item => [propertyId, item]);

    db.query(
        'INSERT INTO property_amenities (property_id, amenity_name) VALUES ?',
        [values],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Amenities saved successfully!' });
        }
    );
});

// UPDATE PROPERTY AMENITIES
app.put('/properties/:id/amenities', (req, res) => {
    const propertyId = req.params.id;
    const { amenities } = req.body;

    if (!Array.isArray(amenities)) {
        return res.status(400).json({ error: 'Invalid amenities' });
    }

    db.query(
        'DELETE FROM property_amenities WHERE property_id = ?',
        [propertyId],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });

            if (amenities.length === 0) {
                return res.json({
                    message: 'Amenities updated successfully!'
                });
            }

            const values = amenities.map(item => [propertyId, item]);

            db.query(
                'INSERT INTO property_amenities (property_id, amenity_name) VALUES ?',
                [values],
                (err) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ message: 'Amenities updated successfully!' });
                }
            );
        }
    );
});

// GET PROPERTY AMENITIES
app.get('/properties/:id/amenities', (req, res) => {
    db.query(
        'SELECT amenity_name FROM property_amenities WHERE property_id = ?',
        [req.params.id],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(result.map(item => item.amenity_name));
        }
    );
});
// UPLOAD PROPERTY IMAGES WITH LABELS
app.post('/properties/:id/images', upload.array('images', 10), (req, res) => {
    const propertyId = req.params.id;

    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No images uploaded' });
    }

    let labels = [];

    try {
        labels = JSON.parse(req.body.labels || '[]');
    } catch (error) {
        return res.status(400).json({ error: 'Invalid image labels' });
    }

    const values = req.files.map((file, index) => [
        propertyId,
        `/uploads/${file.filename}`,
        labels[index] || 'Property Image'
    ]);

    db.query(
        'INSERT INTO property_images (property_id, image_url, image_label) VALUES ?',
        [values],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                message: 'Images and labels uploaded successfully!',
                count: result.affectedRows
            });
        }
    );
});

// GET PROPERTY IMAGES
app.get('/properties/:id/images', (req, res) => {
    db.query(
        'SELECT id, image_url, image_label FROM property_images WHERE property_id = ?',
        [req.params.id],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(result);
        }
    );
});

// DELETE PROPERTY IMAGE
app.delete('/property-images/:id', (req, res) => {
    db.query(
        'DELETE FROM property_images WHERE id = ?',
        [req.params.id],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Image not found.' });
            }

            res.json({ message: 'Image deleted successfully!' });
        }
    );
});

// LOGIN ROUTE
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: 'Please enter email and password.'
        });
    }

    db.query('SELECT * FROM users WHERE email = ?', [email], (err, result) => {
        if (err) return res.status(500).json({ message: 'Database error.' });

        if (result.length === 0) {
            return res.status(401).json({ message: 'Account not found.' });
        }

        const user = result[0];

        bcrypt.compare(password, user.password, (err, isMatch) => {
            if (err) return res.status(500).json({ message: 'Login error.' });

            if (!isMatch) {
                return res.status(401).json({ message: 'Incorrect password.' });
            }

            res.json({
                message: 'Login successful!',
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });
        });
    });
});

// RESET PASSWORD
app.post('/reset-password', (req, res) => {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
        return res.status(400).json({
            message: 'Please enter email and new password.'
        });
    }

    if (newPassword.length < 6) {
        return res.status(400).json({
            message: 'Password must be at least 6 characters.'
        });
    }

    bcrypt.hash(newPassword, 10, (err, hashedPassword) => {
        if (err) {
            return res.status(500).json({
                message: 'Password encryption failed.'
            });
        }

        db.query(
            'UPDATE users SET password = ? WHERE email = ?',
            [hashedPassword, email],
            (err, result) => {
                if (err) return res.status(500).json({ message: 'Database error.' });

                if (result.affectedRows === 0) {
                    return res.status(404).json({ message: 'Account not found.' });
                }

                res.json({ message: 'Password updated successfully!' });
            }
        );
    });
});
// DELETE PROPERTY ROUTE
app.delete('/properties/:id', (req, res) => {
    const propertyId = req.params.id;

    db.query(
        'DELETE FROM property_images WHERE property_id = ?',
        [propertyId],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });

            db.query(
                'DELETE FROM property_amenities WHERE property_id = ?',
                [propertyId],
                (err) => {
                    if (err) return res.status(500).json({ error: err.message });

                    db.query(
                        'DELETE FROM favourites WHERE property_id = ?',
                        [propertyId],
                        (err) => {
                            if (err) return res.status(500).json({ error: err.message });

                            db.query(
                                'DELETE FROM properties WHERE id = ?',
                                [propertyId],
                                (err, result) => {
                                    if (err) return res.status(500).json({ error: err.message });

                                    if (result.affectedRows === 0) {
                                        return res.status(404).json({
                                            message: 'Property not found.'
                                        });
                                    }

                                    res.json({
                                        message: 'Property deleted successfully!'
                                    });
                                }
                            );
                        }
                    );
                }
            );
        }
    );
});

// UPDATE PROPERTY ROUTE
app.put('/properties/:id', (req, res) => {
    const propertyId = req.params.id;

    const {
        title, description, price, property_type, address,
        city_id, bedrooms, bathrooms, area, area_unit
    } = req.body;

    const sql = `
        UPDATE properties
        SET title = ?, description = ?, price = ?,
            property_type = ?, address = ?, city_id = ?,
            bedrooms = ?, bathrooms = ?, area = ?, area_unit = ?
        WHERE id = ?
    `;

    db.query(sql, [
        title, description, price, property_type, address,
        city_id, bedrooms, bathrooms, area, area_unit, propertyId
    ], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Property not found.' });
        }

        res.json({ message: 'Property updated successfully!' });
    });
});

// GET SINGLE PROPERTY
app.get('/properties/:id', (req, res) => {
    db.query(
        'SELECT * FROM properties WHERE id = ?',
        [req.params.id],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });

            if (result.length === 0) {
                return res.status(404).json({ message: 'Property not found.' });
            }

            res.json(result[0]);
        }
    );
});

// GET ALL PROPERTIES
app.get('/properties', (req, res) => {
    db.query('SELECT * FROM properties', (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

// ADD PROPERTY TO FAVORITES
app.post('/favourites', (req, res) => {
    const { user_id, property_id } = req.body;

    if (!user_id || !property_id) {
        return res.status(400).json({
            message: 'User ID and Property ID are required.'
        });
    }

    db.query(
        'SELECT * FROM favourites WHERE user_id = ? AND property_id = ?',
        [user_id, property_id],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });

            if (result.length > 0) {
                return res.json({
                    message: 'Property is already in favorites!'
                });
            }

            db.query(
                'INSERT INTO favourites (user_id, property_id) VALUES (?, ?)',
                [user_id, property_id],
                (err) => {
                    if (err) return res.status(500).json({ error: err.message });

                    res.json({ message: 'Property added to favorites!' });
                }
            );
        }
    );
});

// GET USER FAVORITES
app.get('/favourites/:userId', (req, res) => {
    const sql = `
        SELECT properties.*
        FROM favourites
        JOIN properties ON favourites.property_id = properties.id
        WHERE favourites.user_id = ?
    `;

    db.query(sql, [req.params.userId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

// REMOVE PROPERTY FROM FAVORITES
app.delete('/favourites/:userId/:propertyId', (req, res) => {
    db.query(
        'DELETE FROM favourites WHERE user_id = ? AND property_id = ?',
        [req.params.userId, req.params.propertyId],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });

            res.json({ message: 'Property removed from favorites!' });
        }
    );
});
// GET FAVORITES
app.get('/favourites/:userId', (req, res) => {
    const userId = req.params.userId;

    const sql = `
        SELECT p.*, f.id AS favourite_id
        FROM favourites f
        JOIN properties p ON f.property_id = p.id
        WHERE f.user_id = ?
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: 'Error fetching favourites' });
        }

        res.json(results);
    });
});

// ADD FAVORITE
app.post('/favourites', (req, res) => {
    const { user_id, property_id } = req.body;

    const sql = 'INSERT INTO favourites (user_id, property_id) VALUES (?, ?)';

    db.query(sql, [user_id, property_id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: 'Error adding favourite' });
        }

        res.json({ message: 'Added to favourites' });
    });
});

// REMOVE FAVORITE
app.delete('/favourites/:userId/:propertyId', (req, res) => {
    const { userId, propertyId } = req.params;

    const sql = 'DELETE FROM favourites WHERE user_id = ? AND property_id = ?';

    db.query(sql, [userId, propertyId], (err) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: 'Error removing favourite' });
        }

        res.json({ message: 'Removed from favourites' });
    });
});

// START SERVER
app.listen(PORT, () => {
    console.log(`Nestora server running on port ${PORT}`);
});
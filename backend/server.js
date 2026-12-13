
const express = require('express');
const cors = require('cors');
const db = require('./db');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ==============================
// IMAGE STORAGE
// ==============================

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + '-' +
            Math.round(Math.random() * 1000000000) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }
});

// ==============================
// MIDDLEWARE
// ==============================

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// REQUEST LOGGER
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// JWT AUTHENTICATION
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Access denied. Please login first.'
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                message: 'Invalid or expired token.'
            });
        }

        req.user = user;
        next();
    });
};

// ROLE AUTHORIZATION
const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (
            !req.user ||
            !roles.includes(String(req.user.role).toLowerCase())
        ) {
            return res.status(403).json({
                message: 'You are not authorized to perform this action.'
            });
        }

        next();
    };
};

// ==============================
// HOME
// ==============================

app.get('/', (req, res) => {
    res.send('Welcome to Nestora Backend!');
});

// ==============================
// CITIES
// ==============================

app.get('/cities', (req, res) => {
    db.query('SELECT * FROM cities', (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

// ==============================
// SIGNUP
// ==============================

app.post('/signup', (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: 'Please fill all fields.'
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: 'Password must be at least 6 characters.'
        });
    }

    db.query(
        'SELECT * FROM users WHERE email = ?',
        [email],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Database error.' });
            }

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
        }
    );
});

// ==============================
// LOGIN
// ==============================

app.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: 'Please enter email and password.'
        });
    }

    db.query(
        'SELECT * FROM users WHERE email = ?',
        [email],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Database error.' });
            }

            if (result.length === 0) {
                return res.status(401).json({
                    message: 'Account not found.'
                });
            }

            const user = result[0];

            bcrypt.compare(password, user.password, (err, isMatch) => {
                if (err) {
                    return res.status(500).json({ message: 'Login error.' });
                }

                if (!isMatch) {
                    return res.status(401).json({
                        message: 'Incorrect password.'
                    });
                }

                const token = jwt.sign(
                    {
                        id: user.id,
                        role: user.role
                    },
                    process.env.JWT_SECRET,
                    { expiresIn: '1d' }
                );

                res.json({
                    message: 'Login successful!',
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role
                    }
                });
            });
        }
    );
});

// ==============================
// RESET PASSWORD
// ==============================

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
                if (err) {
                    return res.status(500).json({ message: 'Database error.' });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message: 'Account not found.'
                    });
                }

                res.json({
                    message: 'Password updated successfully!'
                });
            }
        );
    });
});

// ==============================
// ADD PROPERTY
// ==============================

app.post(
    '/properties',
    authenticateToken,
    authorizeRoles('admin', 'agent'),
    (req, res) => {
        const {
            title,
            description,
            price,
            purpose,
            property_type,
            address,
            city_id,
            bedrooms,
            bathrooms,
            area,
            area_unit
        } = req.body;

        if (
            !title || !description || !price ||
            !property_type || !address || !city_id ||
            !area
        ) {
            return res.status(400).json({
                message: 'Please fill all required property fields.'
            });
        }

        const approvalStatus =
            String(req.user.role).toLowerCase() === 'admin'
                ? 'Approved'
                : 'Pending';

        const sql = `
            INSERT INTO properties
            (
                title, description, price, purpose, property_type,
                address, city_id, bedrooms, bathrooms, area,
                area_unit, user_id, approval_status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            title,
            description,
            Number(price),
            purpose || 'Sale',
            property_type,
            address,
            Number(city_id),
            Number(bedrooms) || 0,
            Number(bathrooms) || 0,
            Number(area),
            area_unit || 'Square Feet',
            req.user.id,
            approvalStatus
        ];

        db.query(sql, values, (err, result) => {
            if (err) {
                console.log('ADD PROPERTY ERROR:', err);
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                message: 'Property added successfully!',
                id: result.insertId,
                approval_status: approvalStatus
            });
        });
    }
);

// ==============================
// ADMIN: VIEW ALL PROPERTY LISTINGS
// ==============================

app.get(
    '/admin/properties',
    authenticateToken,
    authorizeRoles('admin'),
    (req, res) => {
        db.query(
            'SELECT * FROM properties ORDER BY id DESC',
            (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json(result);
            }
        );
    }
);

// ADMIN: VIEW PENDING PROPERTIES
app.get(
    '/admin/properties/pending',
    authenticateToken,
    authorizeRoles('admin'),
    (req, res) => {
        db.query(
            "SELECT * FROM properties WHERE approval_status = 'Pending' ORDER BY id DESC",
            (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json(result);
            }
        );
    }
);

// ADMIN: APPROVE OR REJECT PROPERTY
app.put(
    '/admin/properties/:id/approval',
    authenticateToken,
    authorizeRoles('admin'),
    (req, res) => {
        const { approval_status } = req.body;

        if (!['Approved', 'Rejected'].includes(approval_status)) {
            return res.status(400).json({
                message: 'Approval status must be Approved or Rejected.'
            });
        }

        db.query(
            'UPDATE properties SET approval_status = ? WHERE id = ?',
            [approval_status, req.params.id],
            (err, result) => {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message: 'Property not found.'
                    });
                }

                res.json({
                    message: `Property ${approval_status.toLowerCase()} successfully!`
                });
            }
        );
    }
);

// ==============================
// ADMIN DASHBOARD DATA
// ==============================

app.get(
    '/admin/dashboard',
    authenticateToken,
    authorizeRoles('admin'),
    (req, res) => {
        const dashboard = {};

        db.query(
            `SELECT
                COUNT(*) AS total_properties,
                SUM(approval_status = 'Pending') AS pending_properties,
                SUM(approval_status = 'Approved') AS approved_properties,
                SUM(approval_status = 'Rejected') AS rejected_properties
             FROM properties`,
            (err, propertyResult) => {
                if (err) return res.status(500).json({ error: err.message });

                dashboard.properties = propertyResult[0];

                db.query(
                    'SELECT COUNT(*) AS total_users FROM users',
                    (err, userResult) => {
                        if (err) {
                            return res.status(500).json({ error: err.message });
                        }

                        dashboard.total_users = userResult[0].total_users;

                        db.query(
                            `SELECT city_id, COUNT(*) AS total
                             FROM properties
                             GROUP BY city_id`,
                            (err, cityResult) => {
                                if (err) {
                                    return res.status(500).json({ error: err.message });
                                }

                                dashboard.properties_by_city = cityResult;

                                db.query(
                                    `SELECT purpose, COUNT(*) AS total
                                     FROM properties
                                     GROUP BY purpose`,
                                    (err, purposeResult) => {
                                        if (err) {
                                            return res.status(500).json({ error: err.message });
                                        }

                                        dashboard.properties_by_purpose = purposeResult;
                                        res.json(dashboard);
                                    }
                                );
                            }
                        );
                    }
                );
            }
        );
    }
);

// ==============================
// COMPARE 2 OR 3 PROPERTIES
// ==============================

app.get('/properties/compare', (req, res) => {
    const ids = (req.query.ids || '')
        .split(',')
        .map(id => Number(id))
        .filter(id => Number.isInteger(id) && id > 0);

    if (ids.length < 2 || ids.length > 3) {
        return res.status(400).json({
            message: 'Please provide 2 or 3 property IDs.'
        });
    }

    const placeholders = ids.map(() => '?').join(',');

    const sql = `
        SELECT *
        FROM properties
        WHERE id IN (${placeholders})
        AND approval_status = 'Approved'
    `;

    db.query(sql, ids, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });

        if (result.length < 2) {
            return res.status(404).json({
                message: 'At least two approved properties are required.'
            });
        }

        res.json(result);
    });
});

// ==============================
// PUBLIC: GET ALL APPROVED PROPERTIES
// ==============================

app.get('/properties', (req, res) => {
    const { purpose, location, property_type, price, beds } = req.query;

    let sql = `
        SELECT *
        FROM properties
        WHERE approval_status = 'Approved'
    `;

    const values = [];

    if (purpose) {
        sql += ' AND purpose = ?';
        values.push(purpose);
    }

    if (location) {
        sql += ' AND address LIKE ?';
        values.push(`%${location}%`);
    }

    if (property_type) {
        sql += ' AND property_type = ?';
        values.push(property_type);
    }

    if (beds) {
        if (beds === '5') {
            sql += ' AND bedrooms >= 5';
        } else {
            sql += ' AND bedrooms = ?';
            values.push(Number(beds));
        }
    }

    if (price === 'under') {
        sql += ' AND price < 10000000';
    } else if (price === 'middle') {
        sql += ' AND price BETWEEN 10000000 AND 50000000';
    } else if (price === 'above') {
        sql += ' AND price > 50000000';
    }

    sql += ' ORDER BY id DESC';

    db.query(sql, values, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

// ==============================
// GET SINGLE APPROVED PROPERTY
// ==============================

app.get('/properties/:id', (req, res) => {
    db.query(
        `SELECT * FROM properties
         WHERE id = ? AND approval_status = 'Approved'`,
        [req.params.id],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });

            if (result.length === 0) {
                return res.status(404).json({
                    message: 'Property not found or not approved.'
                });
            }

            res.json(result[0]);
        }
    );
});

// ==============================
// UPDATE PROPERTY
// ==============================

app.put(
    '/properties/:id',
    authenticateToken,
    authorizeRoles('admin', 'agent'),
    (req, res) => {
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
            ${String(req.user.role).toLowerCase() === 'admin' ? '' : 'AND user_id = ?'}
        `;

        const values = [
            title, description, price, property_type, address,
            city_id, bedrooms, bathrooms, area,
            area_unit || 'Square Feet',
            req.params.id
        ];

        if (String(req.user.role).toLowerCase() !== 'admin') {
            values.push(req.user.id);
        }

        db.query(sql, values, (err, result) => {
            if (err) return res.status(500).json({ error: err.message });

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Property not found in your listings.'
                });
            }

            res.json({ message: 'Property updated successfully!' });
        });
    }
);

// ==============================
// DELETE PROPERTY
// ==============================

app.delete(
    '/properties/:id',
    authenticateToken,
    authorizeRoles('admin', 'agent'),
    (req, res) => {
        const propertyId = req.params.id;

        const deleteProperty = () => {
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
                                        'DELETE FROM inquiries WHERE property_id = ?',
                                        [propertyId],
                                        (err) => {
                                            if (err) {
                                                return res.status(500).json({ error: err.message });
                                            }

                                            const sql =
                                                String(req.user.role).toLowerCase() === 'admin'
                                                    ? 'DELETE FROM properties WHERE id = ?'
                                                    : 'DELETE FROM properties WHERE id = ? AND user_id = ?';

                                            const values =
                                                String(req.user.role).toLowerCase() === 'admin'
                                                    ? [propertyId]
                                                    : [propertyId, req.user.id];

                                            db.query(sql, values, (err, result) => {
                                                if (err) {
                                                    return res.status(500).json({ error: err.message });
                                                }

                                                if (result.affectedRows === 0) {
                                                    return res.status(404).json({
                                                        message: 'Property not found in your listings.'
                                                    });
                                                }

                                                res.json({
                                                    message: 'Property deleted successfully!'
                                                });
                                            });
                                        }
                                    );
                                }
                            );
                        }
                    );
                }
            );
        };

        deleteProperty();
    }
);

// ==============================
// SAVE PROPERTY AMENITIES
// ==============================

app.post(
    '/properties/:id/amenities',
    authenticateToken,
    authorizeRoles('admin', 'agent'),
    (req, res) => {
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
    }
);

// UPDATE PROPERTY AMENITIES
app.put(
    '/properties/:id/amenities',
    authenticateToken,
    authorizeRoles('admin', 'agent'),
    (req, res) => {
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
    }
);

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

// ==============================
// UPLOAD PROPERTY IMAGES
// ==============================

app.post(
    '/properties/:id/images',
    authenticateToken,
    authorizeRoles('admin', 'agent'),
    upload.array('images', 10),
    (req, res) => {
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
    }
);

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
app.delete(
    '/property-images/:id',
    authenticateToken,
    authorizeRoles('admin', 'agent'),
    (req, res) => {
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
    }
);

// ==============================
// FAVORITES
// ==============================

// ADD TO FAVORITES
app.post('/favourites', authenticateToken, (req, res) => {
    const user_id = req.user.id;
    const { property_id } = req.body;

    if (!property_id) {
        return res.status(400).json({
            message: 'Property ID is required.'
        });
    }

    db.query(
        'SELECT id FROM favourites WHERE user_id = ? AND property_id = ?',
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
app.get('/favourites/:userId', authenticateToken, (req, res) => {
    if (String(req.user.id) !== String(req.params.userId)) {
        return res.status(403).json({
            message: 'You can only access your own favorites.'
        });
    }

    const sql = `
        SELECT properties.*
        FROM favourites
        JOIN properties ON favourites.property_id = properties.id
        WHERE favourites.user_id = ?
        AND properties.approval_status = 'Approved'
    `;

    db.query(sql, [req.user.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

// REMOVE FAVORITE
app.delete('/favourites/:userId/:propertyId', authenticateToken, (req, res) => {
    if (String(req.user.id) !== String(req.params.userId)) {
        return res.status(403).json({
            message: 'You can only remove your own favorites.'
        });
    }

    db.query(
        'DELETE FROM favourites WHERE user_id = ? AND property_id = ?',
        [req.user.id, req.params.propertyId],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });

            res.json({ message: 'Property removed from favorites!' });
        }
    );
});

// ==============================
// INQUIRIES
// ==============================

// BUYER: SEND INQUIRY
app.post('/inquiries', authenticateToken, (req, res) => {
    const { property_id, message } = req.body;

    if (!property_id || !message) {
        return res.status(400).json({
            message: 'Property ID and message are required.'
        });
    }

    const sql = `
        INSERT INTO inquiries (user_id, property_id, message, status)
        VALUES (?, ?, ?, 'Pending')
    `;

    db.query(sql, [req.user.id, property_id, message], (err) => {
        if (err) return res.status(500).json({ error: err.message });

        res.status(201).json({ message: 'Inquiry sent successfully!' });
    });
});

// BUYER: VIEW OWN INQUIRIES
app.get('/inquiries/my', authenticateToken, (req, res) => {
    const sql = `
        SELECT inquiries.*, properties.title AS property_title
        FROM inquiries
        JOIN properties ON inquiries.property_id = properties.id
        WHERE inquiries.user_id = ?
        ORDER BY inquiries.id DESC
    `;

    db.query(sql, [req.user.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

// AGENT: VIEW INQUIRIES FOR OWN LISTINGS
app.get(
    '/inquiries/agent',
    authenticateToken,
    authorizeRoles('agent', 'admin'),
    (req, res) => {
        const sql = `
            SELECT inquiries.*, properties.title AS property_title,
                   users.name AS buyer_name, users.email AS buyer_email
            FROM inquiries
            JOIN properties ON inquiries.property_id = properties.id
            JOIN users ON inquiries.user_id = users.id
            WHERE properties.user_id = ?
            ORDER BY inquiries.id DESC
        `;

        const queryValues =
            String(req.user.role).toLowerCase() === 'admin'
                ? []
                : [req.user.id];

        const adminSql = `
            SELECT inquiries.*, properties.title AS property_title,
                   users.name AS buyer_name, users.email AS buyer_email
            FROM inquiries
            JOIN properties ON inquiries.property_id = properties.id
            JOIN users ON inquiries.user_id = users.id
            ORDER BY inquiries.id DESC
        `;

        db.query(
            queryValues.length ? sql : adminSql,
            queryValues,
            (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json(result);
            }
        );
    }
);

// AGENT: REPLY TO INQUIRY
app.put(
    '/inquiries/:id/reply',
    authenticateToken,
    authorizeRoles('agent', 'admin'),
    (req, res) => {
        const { reply } = req.body;

        if (!reply) {
            return res.status(400).json({ message: 'Reply is required.' });
        }

        const sql = `
            UPDATE inquiries
            JOIN properties ON inquiries.property_id = properties.id
            SET inquiries.reply = ?, inquiries.status = 'Replied'
            WHERE inquiries.id = ?
            ${String(req.user.role).toLowerCase() === 'admin' ? '' : 'AND properties.user_id = ?'}
        `;

        const values =
            String(req.user.role).toLowerCase() === 'admin'
                ? [reply, req.params.id]
                : [reply, req.params.id, req.user.id];

        db.query(sql, values, (err, result) => {
            if (err) return res.status(500).json({ error: err.message });

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Inquiry not found.' });
            }

            res.json({ message: 'Reply sent successfully!' });
        });
    }
);

// ==============================
// AGENT: MY LISTINGS
// ==============================

app.get(
    '/my-listings',
    authenticateToken,
    authorizeRoles('agent', 'admin'),
    (req, res) => {
        const sql =
            String(req.user.role).toLowerCase() === 'admin'
                ? 'SELECT * FROM properties ORDER BY id DESC'
                : 'SELECT * FROM properties WHERE user_id = ? ORDER BY id DESC';

        const values =
            String(req.user.role).toLowerCase() === 'admin'
                ? []
                : [req.user.id];

        db.query(sql, values, (err, results) => {
            if (err) {
                console.log('MY LISTINGS ERROR:', err);
                return res.status(500).json({ error: err.message });
            }

            res.json(results);
        });
    }
);

// ==============================
// AGENT: UPDATE PROPERTY STATUS
// ==============================

app.put(
    '/properties/:id/status',
    authenticateToken,
    authorizeRoles('agent', 'admin'),
    (req, res) => {
        const { listing_status } = req.body;
        const allowedStatuses = ['Available', 'Sold', 'Rented'];

        if (!allowedStatuses.includes(listing_status)) {
            return res.status(400).json({
                message: 'Invalid property status.'
            });
        }

        const sql =
            String(req.user.role).toLowerCase() === 'admin'
                ? 'UPDATE properties SET listing_status = ? WHERE id = ?'
                : 'UPDATE properties SET listing_status = ? WHERE id = ? AND user_id = ?';

        const values =
            String(req.user.role).toLowerCase() === 'admin'
                ? [listing_status, req.params.id]
                : [listing_status, req.params.id, req.user.id];

        db.query(sql, values, (err, result) => {
            if (err) return res.status(500).json({ error: err.message });

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Property not found in your listings.'
                });
            }

            res.json({
                message: 'Property status updated successfully!'
            });
        });
    }
);

// ==============================
// START SERVER
// ==============================

app.listen(PORT, () => {
    console.log(`Nestora server running on port ${PORT}`);
});

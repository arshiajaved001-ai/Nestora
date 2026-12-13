
# Nestora – Real Estate Property Listing Portal

Nestora is a web-based real estate property listing portal developed as a Web Technologies semester project. It allows users to explore properties for sale and rent, while agents can manage property listings, images, amenities, and customer inquiries.

## Features

- User Registration and Login
- Secure Authentication using JWT
- Password Hashing using bcrypt
- Role-Based Access Control
- Browse and Search Properties
- Filter Properties by Location, Type, Purpose, Price, and Bedrooms
- Sort and Paginate Property Listings
- View Property Details and Image Gallery
- Upload Multiple Property Images
- Add and Manage Property Amenities
- Save and Remove Favourite Properties
- Send Property Inquiries
- Agent Inquiry Management and Replies
- Agent Property Listings Management
- Update Property Status (Available, Sold, Rented)
- Interactive Maps using Leaflet and OpenStreetMap

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- React Leaflet
- Leaflet

### Backend
- Node.js
- Express.js
- MySQL
- mysql2
- JWT
- bcrypt
- Multer
- dotenv
- CORS

## Project Structure

```text

Nestora/
│
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── uploads/
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── nestora_db.sql
├── .env.example
├── .gitignore
└── README.md
```

## Requirements

- Node.js and npm
- XAMPP
- MySQL
- Web Browser

## Database Setup

1. Open XAMPP Control Panel.
2. Start Apache and MySQL.
3. Open phpMyAdmin.
4. Create a database named `nestora_db`.
5. Import the provided SQL database file containing the tables and sample data.

## Environment Configuration

Create a `.env` file inside the backend folder.

Add the following variables:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=nestora_db
JWT_SECRET=your_secret_key
```

Never upload the actual `.env` file or secret keys to GitHub.

## Installation and Running

### 1. Clone the Repository

```bash
git clone https://github.com/arshiajaved001-ai/Nestora.git
cd Nestora
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Start Backend Server

```bash
node server.js
```

Backend runs at:

`http://localhost:5000`

### 4. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 5. Start Frontend

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /cities | Get cities |
| GET | /properties | Browse properties |
| POST | /properties | Add property |
| POST | /login | User login |
| POST | /signup | User registration |
| POST | /properties/:id/images | Upload images |
| GET | /properties/:id/images | Get property images |
| POST | /properties/:id/amenities | Save amenities |
| POST | /favourites | Add favourite |
| GET | /favourites/:id | Get favourites |
| POST | /inquiries | Send inquiry |

## Third-Party Services

- OpenStreetMap – Map tiles
- Nominatim – Location search and geocoding
- Leaflet – Interactive maps

## Project Team

- Arshia Javed
- Urooj
- Rabia

## Repository

GitHub: https://github.com/arshiajaved001-ai/Nestora

## Academic Project

Developed for the Web Technologies course.

International Islamic University Islamabad


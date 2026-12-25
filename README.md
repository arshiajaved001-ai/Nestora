# Nestora – Real Estate Property Listing Portal

Nestora is a web-based real estate property listing portal developed as a Web Technologies semester project at International Islamic University Islamabad.

It allows buyers to explore properties for sale and rent, while agents can manage property listings, images, amenities, and customer inquiries. Administrators can manage platform activities and property approvals.

## Features

- User Registration and Login
- Secure Authentication using JWT
- Password Hashing using bcrypt
- Role-Based Access Control (Buyer, Agent, Admin)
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
- Admin Dashboard and Property Management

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
│   ├── package.json
│   └── .env (create locally)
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

Install the following software before running the project:

- Node.js and npm
- XAMPP
- MySQL (included with XAMPP)
- Web Browser
- Git (to clone the repository)

## Getting Started

Follow these instructions to run Nestora on your local computer.

### Step 1: Clone the Repository

Open PowerShell or Terminal and run:

```bash
git clone https://github.com/arshiajaved001-ai/Nestora.git
```

Move into the project folder:

```bash
cd Nestora
```

### Step 2: Set Up the Database

1. Open XAMPP Control Panel.
2. Start Apache and MySQL.
3. Open your browser.
4. Visit `http://localhost/phpmyadmin`.
5. Click on **New** and create a database named:

```text
nestora_db
```

6. Select the newly created database.
7. Open the **Import** tab.
8. Choose the `nestora_db.sql` file from the downloaded Nestora project folder.
9. Click **Import** or **Go**.
10. Wait for the successful import message.

The database contains the required tables and sample project data.

### Step 3: Configure Environment Variables

Inside the `backend` folder, create a new file named:

```text
.env
```

Add the following configuration:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=nestora_db
JWT_SECRET=your_own_secret_key
```

**Important:**

- If your MySQL root account has a password, enter it in `DB_PASSWORD`.
- Replace `your_own_secret_key` with a private random secret.
- Do not upload your actual `.env` file to GitHub.
- The `.env.example` file is provided as a configuration reference.

### Step 4: Install Backend Dependencies

Open PowerShell in the project root and run:

```powershell
cd backend
npm.cmd install
```

After installation, start the backend:

```powershell
node server.js
```

The backend server runs at:

`http://localhost:5000`

You should see a successful database connection message in the terminal.

Keep this terminal running.

### Step 5: Install Frontend Dependencies

Open a **second terminal** in the project root.

Run:

```powershell
cd frontend
npm.cmd install
```

After installation, start the frontend:

```powershell
npm.cmd run dev
```

The frontend runs at:

`http://localhost:5173`

Open this address in your browser to access Nestora.

## Demo Accounts

The following accounts are included in the sample database for project demonstration.

| Role | Email |
|---|---|
| Buyer | test@nestora.com |
| Agent | urooj123@gmail.com |
| Admin | arshiajaved001@gmail.com |

**Demo Login Instructions:**

1. Open Nestora in your browser.
2. Click Get Started.
3. Select the appropriate role.
4. Enter the demo email and password.
5. Click Login.

Demo passwords are shared separately with authorized project team members. They are intentionally not published in this public repository.

**Registration:** New users can create their own Buyer accounts through the signup facility. Agent and Admin accounts require authorized account management.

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

## Troubleshooting

### 1. Database Connection Failed

- Make sure MySQL is running in XAMPP.
- Check database name in your `.env` file.
- Verify your MySQL username and password.
- Make sure `nestora_db` has been imported successfully.

### 2. Backend Does Not Start

- Make sure Node.js is installed.
- Check that backend dependencies have been installed.
- Make sure port 5000 is not already being used.
- Verify that the `.env` file exists inside the backend folder.

### 3. Frontend Does Not Start

- Make sure frontend dependencies have been installed.
- Run `npm.cmd run dev` inside the frontend folder.
- Make sure port 5173 is available.

### 4. Images Are Not Displaying

- Make sure the backend server is running.
- Check that the `backend/uploads` folder is present.
- Verify that the database contains the relevant property image records.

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

International Islamic University Islamabad.

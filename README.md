# Real-Time Event Management Dashboard

A full-stack web application designed to schedule, monitor, and update events in real-time. Built with Node.js, Express, Socket.io, and MySQL, this project features robust session-based authentication, password verification (including bcrypt support), and a modern, responsive user interface.

---

## 🚀 Key Features

* **Real-Time Live Updates**: Instant communication using WebSockets (Socket.io) to synchronize event creation, status updates, and deletions across all connected client browsers without page reloads.
* **Secure Authentication**: Session-based login with middleware guards protecting backend REST APIs and client-side page views.
* **Bcrypt Support**: Built-in compatibility for hashed passwords alongside plain-text fallbacks for administrative seeds.
* **Clean Modern UI**: Aesthetic vanilla CSS implementation featuring glassmorphic containers, smooth animated gradients, responsive grids, and interactive toast notification alerts.
* **Environment-Driven Configuration**: Fully managed configurations utilizing `.env` files for secure API, database credentials, and port handling.

---

## 🛠️ Tech Stack

* **Frontend**: HTML5, Vanilla CSS3, Javascript, Socket.io Client
* **Backend**: Node.js, Express.js, Express Session, Socket.io
* **Database**: MySQL (mysql2 driver)
* **Encryption**: Bcrypt.js

---

## 📦 Database Schema

The application database `realtime_event` consists of:
* `users`: Stores user login credentials (username, password).
* `events`: Tracks scheduled, ongoing, and completed events (event_name, event_status, event_date).
* `messages`: Designed for real-time group chat inside events.
* `participants`: Tracks event attendees.

The complete SQL definitions and default user seeds are documented in the [schema.sql](./schema.sql) file.

---

## 💻 Installation & Setup

Follow these steps to run the project locally on your machine:

### 1. Prerequisites
Ensure you have **Node.js** and **MySQL Server** installed.

### 2. Database Import
1. Open your MySQL client (Command Line, Workbench, or phpMyAdmin).
2. Run the SQL commands located in the `schema.sql` file to create the database and seed the default user.

### 3. Clone and Install Dependencies
1. Open your terminal in the project directory and run:
   ```bash
   npm install
   ```

### 4. Environment Configuration
Create a `.env` file in the root of the project and specify your database credentials:
```env
PORT=4000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=realtime_event
SESSION_SECRET=your_custom_secure_secret_key
```

### 5. Run the Server
Start the backend server:
```bash
node server.js
```

### 6. Access the App
Open your web browser and navigate to:
```
http://localhost:4000/login.html
```
* **Default Username**: `varsha`
* **Default Password**: `12345`

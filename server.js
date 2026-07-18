require("dotenv").config();
const express = require("express");
const mysql = require("mysql2");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: { origin: "*" }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "Public")));

app.use(session({
    secret: process.env.SESSION_SECRET || "realtime_secret",
    resave: false,
    saveUninitialized: false
}));

// MySQL Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "Varsha@2005",
    database: process.env.DB_NAME || "realtime_event"
});

db.connect(err => {
    if (err) console.error("❌ MySQL Connection Error:", err);
    else console.log("✅ MySQL Connected");
});

// Authentication Middleware
const requireAuth = (req, res, next) => {
    if (req.session && req.session.user) {
        next();
    } else {
        res.status(401).send("Unauthorized");
    }
};

// ---------------- CHECK AUTH ----------------
app.get("/check-auth", (req, res) => {
    if (req.session && req.session.user) {
        res.json({ authenticated: true, user: req.session.user });
    } else {
        res.json({ authenticated: false });
    }
});

// ---------------- LOGIN ----------------
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).send("Username and password are required");
    }

    db.query(
        "SELECT * FROM users WHERE username=?",
        [username],
        async (err, result) => {
            if (err) return res.status(500).send(err);
            if (result.length > 0) {
                const user = result[0];
                let isMatch = false;

                // Support both hashed passwords and plain-text fallback (for existing database seeds)
                if (user.password.startsWith("$2a$") || user.password.startsWith("$2b$")) {
                    try {
                        isMatch = await bcrypt.compare(password, user.password);
                    } catch (bcryptErr) {
                        console.error("Bcrypt comparison error:", bcryptErr);
                        isMatch = false;
                    }
                } else {
                    isMatch = (password === user.password);
                }

                if (isMatch) {
                    req.session.user = username;
                    res.send("Login Successful");
                } else {
                    res.status(401).send("Invalid Credentials");
                }
            } else {
                res.status(401).send("Invalid Credentials");
            }
        }
    );
});

// ---------------- LOGOUT ----------------
app.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/login.html");
    });
});

// ---------------- GET EVENTS ----------------
app.get("/get-events", requireAuth, (req, res) => {
    const sql = "SELECT * FROM events ORDER BY id DESC";
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.json([]);
        }
        res.json(results);
    });
});

// ---------------- CREATE EVENT ----------------
app.post("/create-event", requireAuth, (req, res) => {
    const { event_name, event_date } = req.body;
    if (!event_name || !event_date) {
        return res.status(400).json({ success: false, message: "Event name and date are required" });
    }
    let formattedDate = event_date ? event_date.replace("T", " ") + ":00" : null;

    const sql = "INSERT INTO events (event_name, event_status, event_date) VALUES (?, 'Scheduled', ?)";
    db.query(sql, [event_name, formattedDate], (err, result) => {
        if (err) {
            console.error("Insert error:", err);
            return res.json({ success: false });
        }

        // Fetch the newly created event
        db.query("SELECT * FROM events WHERE id = ?", [result.insertId], (err2, rows) => {
            if (err2) return res.json({ success: false });
            const newEvent = rows[0];

            // Broadcast to all clients
            io.emit("new-event", newEvent);

            res.json({ success: true, event: newEvent });
        });
    });
});

// ---------------- UPDATE STATUS ----------------
app.post("/update-status", requireAuth, (req, res) => {
    const { id, status } = req.body;
    if (!id || !status) {
        return res.status(400).send("Event ID and status are required");
    }

    db.query("UPDATE events SET event_status=? WHERE id=?", [status, id], (err) => {
        if (err) return res.status(500).send(err);

        // Broadcast to all clients
        io.emit("statusUpdated", { id, status });
        res.json({ success: true });
    });
});

// ---------------- DELETE EVENT ----------------
app.post("/delete-event", requireAuth, (req, res) => {
    const { id } = req.body;
    if (!id) {
        return res.status(400).json({ success: false, message: "Event ID is required" });
    }
    db.query("DELETE FROM events WHERE id = ?", [id], (err, result) => {
        if (err) {
            console.error("Delete error:", err);
            return res.json({ success: false, message: "Error deleting event" });
        }
        if (result.affectedRows === 0) {
            return res.json({ success: false, message: "Event not found" });
        }

        // Broadcast deletion
        io.emit("eventDeleted", { id });
        res.json({ success: true, message: "Event deleted successfully" });
    });
});

// ---------------- SOCKET.IO ----------------
io.on("connection", socket => {
    console.log("🟢 User Connected");

    socket.on("disconnect", () => {
        console.log("🔴 User Disconnected");
    });
});

// Start Server
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
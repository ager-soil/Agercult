require("dotenv").config();
const path = require("path");

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("./database/db");

const app = express();

app.use(cors());
app.use(express.json());
app.use(
    express.static(
        path.join(__dirname, "../frontend")
    )
);

app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "../frontend/index.html")
    );
});

/* =========================
   REGISTER
========================= */

app.post("/register", async (req, res) => {

    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    db.get(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, user) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error"
                });
            }

            if (user) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists"
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            db.run(
                `INSERT INTO users
                (name, email, password, role)
                VALUES (?, ?, ?, ?)`,
                [name, email, hashedPassword, role],
                function(err) {

                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: "Failed to register user"
                        });
                    }

                    res.status(201).json({
                        success: true,
                        message: "User registered successfully",
                        userId: this.lastID
                    });
                }
            );
        }
    );
});

/* =========================
   LOGIN
========================= */

app.post("/login", (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    db.get(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, user) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error"
                });
            }

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            const passwordMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!passwordMatch) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    email: user.email,
                    role: user.role
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "7d"
                }
            );

            res.json({
                success: true,
                message: "Login successful",
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });
        }
    );
});

async function createDemoUser() {

    db.get(
        "SELECT * FROM users WHERE email = ?",
        ["demo@agriconnect.com"],
        async (err, user) => {

            if (err) {
                console.error(err);
                return;
            }

            if (user) {
                console.log("Demo user already exists.");
                return;
            }

            const hashedPassword =
                await bcrypt.hash("123456", 10);

            db.run(
                `INSERT INTO users
                (name, email, password, role)
                VALUES (?, ?, ?, ?)`,
                [
                    "Demo Farmer",
                    "demo@agriconnect.com",
                    hashedPassword,
                    "farmer"
                ],
                (err) => {

                    if (err) {
                        console.error(err);
                        return;
                    }

                    console.log("Demo user created.");
                }
            );
        }
    );
}

createDemoUser();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
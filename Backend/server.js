require("dotenv").config();
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("./db");
const authenticateToken = require("./middleware/auth");
const { encrypt, decrypt } = require("./utils/crypto");
const gemini = require("./utils/gemini");
const farmEngine = require("./utils/farmEngine");

const app = express();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 4 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith("image/")) {
            return cb(new Error("Only image uploads are allowed"));
        }
        cb(null, true);
    }
});

app.use(cors());
app.use(express.json());
app.use(
    express.static(
        path.join(__dirname, "../Frontend")
    )
);

app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "../Frontend/index.html")
    );
});

/* =========================
   DB HELPERS (promise wrappers)
========================= */

function dbGet(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => err ? reject(err) : resolve(row));
    });
}

function dbAll(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows));
    });
}

function dbRun(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            err ? reject(err) : resolve(this);
        });
    });
}

async function getGeminiCredentials(userId) {

    const user = await dbGet(
        "SELECT gemini_api_key_enc, gemini_model FROM users WHERE id = ?",
        [userId]
    );

    if (!user || !user.gemini_api_key_enc) {
        const err = new Error("No Gemini API key configured");
        err.code = "NO_GEMINI_KEY";
        throw err;
    }

    return {
        apiKey: decrypt(user.gemini_api_key_enc),
        model: user.gemini_model || gemini.DEFAULT_MODEL
    };
}

function handleAiError(res, err) {

    if (err.code === "NO_GEMINI_KEY") {
        return res.status(400).json({
            success: false,
            code: "NO_GEMINI_KEY",
            message: "Add your Gemini API key in Settings to use this feature."
        });
    }

    if (err instanceof gemini.GeminiError) {
        return res.status(502).json({
            success: false,
            message: err.message
        });
    }

    console.error(err);
    return res.status(500).json({ success: false, message: "Unexpected server error" });
}

//UPLOAD CONFIG

const uploadsDirectory = path.join(
    __dirname,
    "uploads",
    "profiles"
);

fs.mkdirSync(uploadsDirectory, {
    recursive: true
});

app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// MULTER config

const profileStorage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, uploadsDirectory);
    },

    filename: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();

        callback(
            null,
            `user-${req.user.id}-${Date.now()}${extension}`
        );
    }
});

const profileUpload = multer({
    storage: profileStorage,

    limits: {
        fileSize: 2 * 1024 * 1024
    },

    fileFilter: (req, file, callback) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return callback(
                new Error(
                    "Only JPG, PNG and WebP images are allowed."
                )
            );
        }

        callback(null, true);
    }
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

    try {
        const existing = await dbGet("SELECT id FROM users WHERE email = ?", [email]);

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await dbRun(
            `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            [name, email, hashedPassword, role]
        );

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            userId: result.lastID
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to register user" });
    }
});

/* =========================
   LOGIN
========================= */

app.post("/login", async (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    try {
        const user = await dbGet("SELECT * FROM users WHERE email = ?", [email]);

        if (!user) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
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

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Database error" });
    }
});

/* =========================
   SETTINGS — PROFILE
========================= */

app.get("/api/settings/profile", authenticateToken, async (req, res) => {

    try {
        const user = await dbGet(
            `SELECT name, email, role, location, farm_size, main_crop,
                    soil_type, irrigation, experience, phone, created_at
             FROM users WHERE id = ?`,
            [req.user.id]
        );

        res.json({ success: true, profile: user });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to load profile" });
    }
});

app.post("/api/settings/profile", authenticateToken, async (req, res) => {

    const { name, location, farm_size, main_crop, soil_type, irrigation, experience, phone } = req.body;

    try {
        await dbRun(
            `UPDATE users SET
                name = COALESCE(?, name),
                location = ?, farm_size = ?, main_crop = ?,
                soil_type = ?, irrigation = ?, experience = ?, phone = ?
             WHERE id = ?`,
            [profile_picture, name, location, farm_size, main_crop, soil_type, irrigation, experience, phone, req.user.id]
        );

        const user = await dbGet(
            `SELECT name, email, role, location, farm_size, main_crop,
                    soil_type, irrigation, experience, phone
             FROM users WHERE id = ?`,
            [req.user.id]
        );

        res.json({ success: true, profile: user });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to update profile" });
    }
});

/* =========================
   SETTINGS — GEMINI KEY
========================= */

app.get("/api/settings/gemini-key", authenticateToken, async (req, res) => {

    try {
        const user = await dbGet(
            "SELECT gemini_api_key_enc, gemini_model FROM users WHERE id = ?",
            [req.user.id]
        );

        if (!user || !user.gemini_api_key_enc) {
            return res.json({ success: true, isSet: false, model: gemini.DEFAULT_MODEL });
        }

        const rawKey = decrypt(user.gemini_api_key_enc) || "";

        res.json({
            success: true,
            isSet: true,
            last4: rawKey.slice(-4),
            model: user.gemini_model || gemini.DEFAULT_MODEL
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to load Gemini settings" });
    }
});

app.post("/api/settings/gemini-key", authenticateToken, async (req, res) => {

    const { apiKey, model } = req.body;

    try {
        if (!apiKey) {
            await dbRun(
                "UPDATE users SET gemini_api_key_enc = NULL WHERE id = ?",
                [req.user.id]
            );
            return res.json({ success: true, isSet: false, message: "Gemini key removed" });
        }

        const encrypted = encrypt(apiKey);

        await dbRun(
            "UPDATE users SET gemini_api_key_enc = ?, gemini_model = ? WHERE id = ?",
            [encrypted, model || gemini.DEFAULT_MODEL, req.user.id]
        );

        res.json({
            success: true,
            isSet: true,
            last4: apiKey.slice(-4),
            model: model || gemini.DEFAULT_MODEL,
            message: "Gemini key saved"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to save Gemini key" });
    }
});

/* =========================
   AGERBOT AI — PEST/DISEASE DETECTION
========================= */

const AGERBOT_SYSTEM_PROMPT = `You are AgerBot AI, a plant pathology and entomology expert for farmers.
You will be given a photo of a crop leaf, stem or fruit. Identify any pest damage or disease.
Respond with ONLY a single valid JSON object (no markdown fences, no extra text) matching this shape:
{
  "diagnosis": string (name of the disease/pest, or "Healthy" if no issue is visible),
  "confidence": number (0-100),
  "severity": "none" | "low" | "medium" | "high",
  "symptoms": string[],
  "organicTreatment": string[],
  "chemicalTreatment": string[],
  "prevention": string[],
  "notes": string (short additional context)
}`;

function parseAgerbotResponse(rawText) {

    const cleaned = rawText.trim().replace(/^```json/i, "").replace(/^```/, "").replace(/```$/, "").trim();

    try {
        return JSON.parse(cleaned);
    } catch {
        return {
            diagnosis: "Unable to parse AI response",
            confidence: 0,
            severity: "none",
            symptoms: [],
            organicTreatment: [],
            chemicalTreatment: [],
            prevention: [],
            notes: rawText
        };
    }
}

app.post("/api/agerbot/scan", authenticateToken, upload.single("image"), async (req, res) => {

    if (!req.file) {
        return res.status(400).json({ success: false, message: "An image file is required" });
    }

    const crop = req.body.crop || "";

    try {
        const { apiKey, model } = await getGeminiCredentials(req.user.id);

        const prompt = crop
            ? `The farmer says this is a ${crop} plant. Analyze the attached photo for pests or disease.`
            : "Analyze the attached crop photo for pests or disease.";

        const rawText = await gemini.generateVision({
            apiKey,
            model,
            systemInstruction: AGERBOT_SYSTEM_PROMPT,
            prompt,
            imageBase64: req.file.buffer.toString("base64"),
            mimeType: req.file.mimetype
        });

        const diagnosis = parseAgerbotResponse(rawText);
        const thumbnail = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

        const result = await dbRun(
            "INSERT INTO scans (user_id, crop, diagnosis, thumbnail) VALUES (?, ?, ?, ?)",
            [req.user.id, crop, JSON.stringify(diagnosis), thumbnail]
        );

        res.json({
            success: true,
            scan: {
                id: result.lastID,
                crop,
                diagnosis,
                thumbnail,
                created_at: new Date().toISOString()
            }
        });

    } catch (err) {
        handleAiError(res, err);
    }
});

app.get("/api/agerbot/history", authenticateToken, async (req, res) => {

    try {
        const rows = await dbAll(
            "SELECT id, crop, diagnosis, thumbnail, created_at FROM scans WHERE user_id = ? ORDER BY created_at DESC LIMIT 20",
            [req.user.id]
        );

        const scans = rows.map(row => ({
            ...row,
            diagnosis: JSON.parse(row.diagnosis)
        }));

        res.json({ success: true, scans });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to load scan history" });
    }
});

/* =========================
   EXPERT CONSULTATION — AI CHAT
========================= */

const EXPERT_SYSTEM_PROMPT = `You are "AgerBot Expert Advisor", a warm, experienced agricultural consultant
available for instant chat with farmers, similar to an on-demand expert consultation service.
Give practical, safe, actionable advice on crops, soil, irrigation, pests, weather planning and farm
management. Keep replies concise (a few short paragraphs or a bullet list). If asked something unrelated
to agriculture, politely steer the conversation back to farming topics.`;

app.post("/api/expert/chat", authenticateToken, async (req, res) => {

    const { message } = req.body;

    if (!message || !message.trim()) {
        return res.status(400).json({ success: false, message: "Message cannot be empty" });
    }

    try {
        const { apiKey, model } = await getGeminiCredentials(req.user.id);

        const history = await dbAll(
            "SELECT role, content FROM chat_messages WHERE user_id = ? ORDER BY created_at ASC LIMIT 20",
            [req.user.id]
        );

        const reply = await gemini.generateText({
            apiKey,
            model,
            systemInstruction: EXPERT_SYSTEM_PROMPT,
            messages: [...history, { role: "user", content: message }]
        });

        await dbRun(
            "INSERT INTO chat_messages (user_id, role, content) VALUES (?, 'user', ?)",
            [req.user.id, message]
        );

        await dbRun(
            "INSERT INTO chat_messages (user_id, role, content) VALUES (?, 'assistant', ?)",
            [req.user.id, reply]
        );

        res.json({ success: true, reply });

    } catch (err) {
        handleAiError(res, err);
    }
});

app.get("/api/expert/history", authenticateToken, async (req, res) => {

    try {
        const rows = await dbAll(
            "SELECT role, content, created_at FROM chat_messages WHERE user_id = ? ORDER BY created_at ASC LIMIT 100",
            [req.user.id]
        );

        res.json({ success: true, messages: rows });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to load chat history" });
    }
});

/* =========================
   VIRTUFARM — SIMULATION
========================= */

app.get("/api/virtufarm/state", authenticateToken, async (req, res) => {

    try {
        const sim = await dbGet(
            "SELECT * FROM farm_simulations WHERE user_id = ?",
            [req.user.id]
        );

        const logs = sim
            ? await dbAll(
                "SELECT day, message, created_at FROM farm_logs WHERE user_id = ? ORDER BY id DESC LIMIT 15",
                [req.user.id]
            )
            : [];

        res.json({ success: true, simulation: sim || null, logs, crops: farmEngine.CROPS });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to load farm state" });
    }
});

app.post("/api/virtufarm/start", authenticateToken, async (req, res) => {

    const { crop } = req.body;
    const config = farmEngine.getCropConfig(crop);

    if (!config) {
        return res.status(400).json({ success: false, message: "Unknown crop selected" });
    }

    try {
        await dbRun("DELETE FROM farm_logs WHERE user_id = ?", [req.user.id]);

        await dbRun(
            `INSERT INTO farm_simulations
                (user_id, crop, day, growth_stage, water_level, fertilizer_level, health, pest_level, weather, status, yield_score)
             VALUES (?, ?, 0, 'seedling', 70, 70, 100, 0, 'sunny', 'growing', NULL)
             ON CONFLICT(user_id) DO UPDATE SET
                crop = excluded.crop, day = 0, growth_stage = 'seedling',
                water_level = 70, fertilizer_level = 70, health = 100, pest_level = 0,
                weather = 'sunny', status = 'growing', yield_score = NULL,
                updated_at = CURRENT_TIMESTAMP`,
            [req.user.id, crop]
        );

        await dbRun(
            "INSERT INTO farm_logs (user_id, day, message) VALUES (?, 0, ?)",
            [req.user.id, `Started a new ${config.name} simulation.`]
        );

        const sim = await dbGet("SELECT * FROM farm_simulations WHERE user_id = ?", [req.user.id]);

        res.json({ success: true, simulation: sim });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to start simulation" });
    }
});

app.post("/api/virtufarm/action", authenticateToken, async (req, res) => {

    const { action } = req.body;
    const validActions = ["water", "fertilize", "treatPest", "advanceDay", "harvest"];

    if (!validActions.includes(action)) {
        return res.status(400).json({ success: false, message: "Unknown action" });
    }

    try {
        const sim = await dbGet("SELECT * FROM farm_simulations WHERE user_id = ?", [req.user.id]);

        if (!sim) {
            return res.status(400).json({ success: false, message: "Start a simulation first" });
        }

        if (sim.status === "harvested" || sim.status === "failed") {
            return res.status(400).json({ success: false, message: "This simulation has ended. Start a new one." });
        }

        let update;
        let logMessage;

        if (action === "harvest") {

            if (sim.status !== "ready") {
                return res.status(400).json({ success: false, message: "Crop is not ready to harvest yet" });
            }

            update = farmEngine.harvest(sim);
            logMessage = `Harvested! Final yield score: ${update.yield_score}/100.`;

        } else if (action === "advanceDay") {

            update = farmEngine.advanceDay(sim);
            logMessage = `Day ${update.day}: ${update.message}`;

        } else {

            update = farmEngine.applyAction(sim, action);
            logMessage = update.message;
        }

        const fields = { ...sim, ...update };

        await dbRun(
            `UPDATE farm_simulations SET
                day = ?, growth_stage = ?, water_level = ?, fertilizer_level = ?,
                health = ?, pest_level = ?, weather = ?, status = ?, yield_score = ?,
                updated_at = CURRENT_TIMESTAMP
             WHERE user_id = ?`,
            [
                fields.day, fields.growth_stage, fields.water_level, fields.fertilizer_level,
                fields.health, fields.pest_level, fields.weather, fields.status, fields.yield_score ?? null,
                req.user.id
            ]
        );

        await dbRun(
            "INSERT INTO farm_logs (user_id, day, message) VALUES (?, ?, ?)",
            [req.user.id, fields.day, logMessage]
        );

        const updatedSim = await dbGet("SELECT * FROM farm_simulations WHERE user_id = ?", [req.user.id]);
        const logs = await dbAll(
            "SELECT day, message, created_at FROM farm_logs WHERE user_id = ? ORDER BY id DESC LIMIT 15",
            [req.user.id]
        );

        res.json({ success: true, simulation: updatedSim, logs });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to update simulation" });
    }
});

async function createDemoUser() {

    try {
        const existing = await dbGet("SELECT id FROM users WHERE email = ?", ["demo@agriconnect.com"]);

        if (existing) {
            console.log("Demo user already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash("123456", 10);

        await dbRun(
            `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            ["Demo Farmer", "demo@agriconnect.com", hashedPassword, "farmer"]
        );

        console.log("Demo user created.");

    } catch (err) {
        console.error("Failed to create demo user:", err.message);
    }
}

createDemoUser();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
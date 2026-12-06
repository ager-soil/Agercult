require("dotenv").config();
const multer = require("multer");
const path = require("path");

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("./db");
const authenticateToken = require("./middleware/auth");
const { encrypt, decrypt } = require("./utils/crypto");
const gemini = require("./utils/gemini");

const app = express();
const jwtSecret = process.env.JWT_SECRET || "";
const encryptionSecret = process.env.ENCRYPTION_SECRET || "";
if (Buffer.byteLength(jwtSecret) < 32) throw new Error("JWT_SECRET must be a random value of at least 32 bytes.");
if (Buffer.byteLength(encryptionSecret) < 32) throw new Error("ENCRYPTION_SECRET must be a separate random value of at least 32 bytes.");

const allowedOrigins = new Set((process.env.CORS_ORIGINS || process.env.APP_ORIGIN || "").split(",").map(v => v.trim()).filter(Boolean));
const rateBuckets = new Map();
function rateLimit({ windowMs, max, message }) {
    return (req, res, next) => {
        const now = Date.now();
        const key = `${req.ip}:${req.baseUrl}${req.path}`;
        let bucket = rateBuckets.get(key);
        if (!bucket || now >= bucket.resetAt) {
            bucket = { count: 0, resetAt: now + windowMs };
            rateBuckets.set(key, bucket);
        }
        bucket.count += 1;
        if (rateBuckets.size > 5000) {
            for (const [entry, value] of rateBuckets) if (now >= value.resetAt) rateBuckets.delete(entry);
        }
        res.set("RateLimit-Limit", String(max));
        res.set("RateLimit-Remaining", String(Math.max(0, max - bucket.count)));
        if (bucket.count > max) return res.status(429).json({ success: false, message });
        next();
    };
}
app.use((req, res, next) => {
    res.set({
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "camera=(self), microphone=(self), geolocation=()"
    });
    next();
});
app.use((req, res, next) => {
    const origin = req.get("Origin");
    if (!origin) return next();

    try {
        if (new URL(origin).host === req.get("host")) return next();
    } catch {
        return res.status(403).json({ success: false, message: "Origin not allowed." });
    }

    if (!allowedOrigins.has(origin)) {
        return res.status(403).json({ success: false, message: "Origin not allowed." });
    }

    return cors({
        origin,
        methods: ["GET", "POST", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: false,
        maxAge: 600
    })(req, res, next);
});
app.use(express.json({ limit: "1mb" }));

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

function validateImageUpload(req, res, next) {
    if (!req.file) return next();
    const bytes = req.file.buffer;
    let mime = null;
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) mime = "image/jpeg";
    else if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) mime = "image/png";
    else if (bytes.length >= 12 && bytes.toString("ascii",0,4) === "RIFF" && bytes.toString("ascii",8,12) === "WEBP") mime = "image/webp";
    if (!mime) return res.status(415).json({ success:false, message:"Upload a valid JPEG, PNG, or WebP image." });
    req.file.mimetype = mime;
    next();
}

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
        const status = err.code === "GEMINI_TIMEOUT" ? 504 : 502;
        return res.status(status).json({
            success: false,
            code: err.code,
            message: err.message
        });
    }

    console.error(err);
    return res.status(500).json({ success: false, message: "Unexpected server error" });
}

/* =========================
   REGISTER
========================= */

app.post("/register", rateLimit({ windowMs: 3600000, max: 5, message: "Too many registration attempts. Try again later." }), async (req, res) => {

    const { name, email, password, role } = req.body || {};

    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string" || typeof role !== "string" || !name.trim() || !email.trim() || !password || !role) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    if (!["farmer", "expert", "cooperative"].includes(role)) return res.status(400).json({ success:false, message:"Invalid account role." });
    if (name.trim().length > 80 || email.trim().length > 254 || password.length < 12 || Buffer.byteLength(password,"utf8") > 72 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({ success:false, message:"Enter a valid name and email. Passwords must be at least 12 characters." });
    }
    try {
        const existing = await dbGet("SELECT id FROM users WHERE email = ?", [email.trim().toLowerCase()]);

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await dbRun(
            `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            [name.trim(), email.trim().toLowerCase(), hashedPassword, role]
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

app.post("/login", rateLimit({ windowMs: 900000, max: 8, message: "Too many login attempts. Try again in 15 minutes." }), async (req, res) => {

    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    try {
        const user = await dbGet("SELECT * FROM users WHERE email = ?", [email.trim().toLowerCase()]);

        if (!user) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            jwtSecret,
            { expiresIn: "1h", algorithm: "HS256" }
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
            [name, location, farm_size, main_crop, soil_type, irrigation, experience, phone, req.user.id]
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

const AI_RESPONSE_LANGUAGES = {
    "en-IN":"English","as-IN":"Assamese","bn-IN":"Bengali","brx-IN":"Bodo","doi-IN":"Dogri",
    "gu-IN":"Gujarati","hi-IN":"Hindi","kn-IN":"Kannada","ks-IN":"Kashmiri","kok-IN":"Konkani",
    "mai-IN":"Maithili","ml-IN":"Malayalam","mni-IN":"Manipuri (Meitei)","mr-IN":"Marathi",
    "ne-IN":"Nepali","or-IN":"Odia","pa-IN":"Punjabi","sa-IN":"Sanskrit","sat-IN":"Santali",
    "sd-IN":"Sindhi","ta-IN":"Tamil","te-IN":"Telugu","ur-IN":"Urdu"
};
function getResponseLanguage(value) {
    return typeof value === "string" && AI_RESPONSE_LANGUAGES[value] ? AI_RESPONSE_LANGUAGES[value] : "English";
}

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

app.post("/api/agerbot/scan", authenticateToken, rateLimit({ windowMs:60000, max:8, message:"Too many scans. Please wait a minute." }), upload.single("image"), validateImageUpload, async (req, res) => {

    if (!req.file) {
        return res.status(400).json({ success: false, message: "An image file is required" });
    }

    const crop = typeof req.body.crop === "string" ? req.body.crop.trim().slice(0,80) : "";
    const responseLanguage = getResponseLanguage(req.body.language);

    try {
        const { apiKey, model } = await getGeminiCredentials(req.user.id);

        const prompt = crop
            ? `The farmer says this is a ${crop} plant. Analyze the attached photo for pests or disease.`
            : "Analyze the attached crop photo for pests or disease.";

        const rawText = await gemini.generateVision({
            apiKey,
            model,
            systemInstruction: AGERBOT_SYSTEM_PROMPT + `Write all farmer-facing text in ${responseLanguage}. Preserve the exact JSON structure and English severity enum values.`,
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

app.post("/api/expert/chat", authenticateToken, rateLimit({ windowMs:60000, max:20, message:"Too many messages. Please wait a minute." }), async (req, res) => {

    const { message } = req.body || {};
    const responseLanguage = getResponseLanguage(req.body && req.body.language);

    if (typeof message !== "string" || !message.trim() || message.length > 4000) {
        return res.status(400).json({ success: false, message: "Message cannot be empty" });
    }

    try {
        const { apiKey, model } = await getGeminiCredentials(req.user.id);

        const history = await dbAll(
            `SELECT role, content FROM (
                SELECT id, role, content
                FROM chat_messages
                WHERE user_id = ?
                ORDER BY id DESC
                LIMIT 20
             ) AS recent_messages
             ORDER BY id ASC`,
            [req.user.id]
        );

        const reply = await gemini.generateText({
            apiKey,
            model,
            systemInstruction: EXPERT_SYSTEM_PROMPT + `Respond in ${responseLanguage}. Use clear, locally understandable agricultural language. Keep crop names, measurements and chemical names unambiguous.`,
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
            `SELECT role, content, created_at FROM (
                SELECT id, role, content, created_at
                FROM chat_messages
                WHERE user_id = ?
                ORDER BY id DESC
                LIMIT 100
             ) AS recent_messages
             ORDER BY id ASC`,
            [req.user.id]
        );

        res.json({ success: true, messages: rows });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to load chat history" });
    }
});

app.delete("/api/expert/history", authenticateToken, async (req, res) => {
    try {
        await dbRun("DELETE FROM chat_messages WHERE user_id = ?", [req.user.id]);
        res.json({ success: true, message: "Expert chat history cleared." });
    } catch (err) {
        console.error("Failed to clear Expert Chat history:", err);
        res.status(500).json({ success: false, message: "Failed to clear chat history." });
    }
});

app.delete("/api/account", authenticateToken, rateLimit({windowMs:3600000,max:3,message:"Too many deletion attempts. Try again later."}), async (req,res) => {
    if (req.user.email === "demo@agriconnect.com") {
        return res.status(403).json({success:false,message:"The shared demo account cannot be deleted."});
    }
    try {
        await dbRun("DELETE FROM scans WHERE user_id = ?", [req.user.id]);
        await dbRun("DELETE FROM chat_messages WHERE user_id = ?", [req.user.id]);
        await dbRun("DELETE FROM farm_logs WHERE user_id = ?", [req.user.id]);
        await dbRun("DELETE FROM farm_simulations WHERE user_id = ?", [req.user.id]);
        await dbRun("DELETE FROM users WHERE id = ?", [req.user.id]);
        res.json({success:true,message:"Your account and associated data have been deleted."});
    } catch (err) {
        console.error("Account deletion failed:",err);
        res.status(500).json({success:false,message:"Failed to delete account data."});
    }
});

app.use((err,req,res,next)=>{
    if(err&&err.name==="MulterError") return res.status(err.code==="LIMIT_FILE_SIZE"?413:400).json({success:false,message:err.code==="LIMIT_FILE_SIZE"?"Image must be 4 MB or smaller.":"Invalid image upload."});
    if(err&&err.message==="Origin is not allowed by CORS") return res.status(403).json({success:false,message:"Origin not allowed."});
    console.error("Request error:",err);
    res.status(500).json({success:false,message:"Unexpected server error."});
});

const PORT = process.env.PORT || 3000;

db.ready.then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}).catch((err) => {
    console.error("Database initialization failed; server was not started:", err);
    db.close(() => {
        process.exitCode = 1;
    });
});
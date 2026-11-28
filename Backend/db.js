const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "database.sqlite");
let resolveReady;
let rejectReady;
const ready = new Promise((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
});

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Database connection failed:", err.message);
        rejectReady(err);
        return;
    }

    console.log("Connected to SQLite database.");
    initializeDatabase().then(resolveReady).catch(rejectReady);
});

function dbRun(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
}

function dbAll(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

async function addColumnIfMissing(table, columnDef) {
    const columnName = columnDef.split(" ")[0];
    const columns = await dbAll(`PRAGMA table_info(${table})`);
    if (columns.some(column => column.name === columnName)) return;
    await dbRun(`ALTER TABLE ${table} ADD COLUMN ${columnDef}`);
}

async function initializeDatabase() {
    await dbRun(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    const userColumns = [
        "location TEXT",
        "farm_size TEXT",
        "main_crop TEXT",
        "soil_type TEXT",
        "irrigation TEXT",
        "experience TEXT",
        "phone TEXT",
        "gemini_api_key_enc TEXT",
        "gemini_model TEXT"
    ];
    for (const columnDef of userColumns) {
        await addColumnIfMissing("users", columnDef);
    }

    await dbRun(`
        CREATE TABLE IF NOT EXISTS scans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            crop TEXT,
            diagnosis TEXT NOT NULL,
            thumbnail TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    `);

    await dbRun(`
        CREATE TABLE IF NOT EXISTS chat_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    `);

    await dbRun(`
        CREATE TABLE IF NOT EXISTS farm_simulations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER UNIQUE NOT NULL,
            crop TEXT NOT NULL,
            day INTEGER NOT NULL DEFAULT 0,
            growth_stage TEXT NOT NULL DEFAULT 'seedling',
            water_level INTEGER NOT NULL DEFAULT 70,
            fertilizer_level INTEGER NOT NULL DEFAULT 70,
            health INTEGER NOT NULL DEFAULT 100,
            pest_level INTEGER NOT NULL DEFAULT 0,
            weather TEXT NOT NULL DEFAULT 'sunny',
            status TEXT NOT NULL DEFAULT 'growing',
            yield_score INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    `);

    await dbRun(`
        CREATE TABLE IF NOT EXISTS farm_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            day INTEGER NOT NULL,
            message TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    `);

    console.log("Tables checked/created.");
}

db.ready = ready;
module.exports = db;
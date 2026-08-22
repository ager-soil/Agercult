const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "database.sqlite");

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Database connection failed:", err.message);
    } else {
        console.log("Connected to SQLite database.");
        createTables();
    }
});

function addColumnIfMissing(table, columnDef) {
    const columnName = columnDef.split(" ")[0];
    db.run(`ALTER TABLE ${table} ADD COLUMN ${columnDef}`, (err) => {
        if (err && !/duplicate column name/i.test(err.message)) {
            console.error(`Failed to add column ${columnName} to ${table}:`, err.message);
        }
    });
}

function createTables() {

    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, () => {
        addColumnIfMissing("users", "location TEXT");
        addColumnIfMissing("users", "farm_size TEXT");
        addColumnIfMissing("users", "main_crop TEXT");
        addColumnIfMissing("users", "soil_type TEXT");
        addColumnIfMissing("users", "irrigation TEXT");
        addColumnIfMissing("users", "experience TEXT");
        addColumnIfMissing("users", "phone TEXT");
        addColumnIfMissing("users", "gemini_api_key_enc TEXT");
        addColumnIfMissing("users", "gemini_model TEXT");
    });

    db.run(`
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

    db.run(`
        CREATE TABLE IF NOT EXISTS chat_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    `);

    db.run(`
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

    db.run(`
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

module.exports = db;
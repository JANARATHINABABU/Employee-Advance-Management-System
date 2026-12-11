const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = path.join(__dirname, 'advance_ledger.db');
const db = new sqlite3.Database(dbPath);

function runAsync(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) return reject(err);
            resolve({ lastID: this.lastID, changes: this.changes });
        });
    });
}

function getAsync(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) return reject(err);
            resolve(row);
        });
    });
}

function allAsync(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

async function ensureColumnExists(tableName, columnName, columnDef) {
    const columns = await allAsync(`PRAGMA table_info(${tableName})`);
    const exists = Array.isArray(columns) && columns.some((c) => c.name === columnName);
    if (!exists) {
        await runAsync(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`);
    }
}

async function initDatabase() {
    await runAsync('PRAGMA foreign_keys = ON');

    await runAsync(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            contact TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    `);

    await runAsync(`
        CREATE TABLE IF NOT EXISTS otp_codes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            contact TEXT NOT NULL,
            purpose TEXT NOT NULL,
            otp TEXT NOT NULL,
            expires_at INTEGER NOT NULL,
            verified INTEGER NOT NULL DEFAULT 0
        )
    `);

    await runAsync(`
        CREATE TABLE IF NOT EXISTS employees (
            user_id INTEGER NOT NULL,
            id TEXT NOT NULL,
            name TEXT NOT NULL,
            email TEXT DEFAULT '',
            total_advance REAL NOT NULL DEFAULT 0,
            total_deducted REAL NOT NULL DEFAULT 0,
            balance REAL NOT NULL DEFAULT 0,
            status_option TEXT DEFAULT '',
            last_updated TEXT NOT NULL,
            PRIMARY KEY (user_id, id),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);

    await runAsync(`
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            employee_id TEXT NOT NULL,
            employee_name TEXT NOT NULL,
            type TEXT NOT NULL,
            amount REAL NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);

    await ensureColumnExists('employees', 'email', "TEXT DEFAULT ''");
    await ensureColumnExists('employees', 'status_option', "TEXT DEFAULT ''");
}

async function createUser({ username, contact, passwordHash, createdAt }) {
    return runAsync(
        `INSERT INTO users (username, contact, password_hash, created_at)
         VALUES (?, ?, ?, ?)`,
        [username, contact, passwordHash, createdAt]
    );
}

async function updateUserPasswordHash(userId, newPasswordHash) {
    return runAsync(
        `UPDATE users SET password_hash = ? WHERE id = ?`,
        [newPasswordHash, userId]
    );
}

module.exports = {
    db,
    dbPath,
    runAsync,
    getAsync,
    allAsync,
    initDatabase,
    createUser,
    updateUserPasswordHash
};
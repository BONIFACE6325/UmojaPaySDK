const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

let db;

async function initDb() {
    db = await open({
        filename: path.join(__dirname, 'university.sqlite'),
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS courses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS enrollments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id TEXT UNIQUE NOT NULL,
            student_name TEXT NOT NULL,
            course_id INTEGER NOT NULL,
            phone TEXT NOT NULL,
            status TEXT DEFAULT 'PENDING',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);

    // Seed Courses if empty
    const count = await db.get('SELECT count(*) as c FROM courses');
    if (count.c === 0) {
        await db.run("INSERT INTO courses (name, price) VALUES ('Bachelor of Computer Science', 5000)");
        await db.run("INSERT INTO courses (name, price) VALUES ('Bachelor of Business Admin', 4000)");
        await db.run("INSERT INTO courses (name, price) VALUES ('Diploma in IT', 2500)");
    }

    return db;
}

function getDb() {
    if (!db) throw new Error('DB not initialized');
    return db;
}

module.exports = { initDb, getDb };

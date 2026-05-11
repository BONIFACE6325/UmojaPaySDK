const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('--- RECENT TRANSACTIONS ---');
db.all('SELECT reference, status, customer_name, created_at FROM transactions ORDER BY id DESC LIMIT 5', (err, rows) => {
    if (err) {
        console.error('Error reading DB:', err.message);
        return;
    }
    rows.forEach(row => {
        console.log(`Ref: ${row.reference} | Status: ${row.status} | Name: ${row.customer_name} | Date: ${row.created_at}`);
    });
    db.close();
});

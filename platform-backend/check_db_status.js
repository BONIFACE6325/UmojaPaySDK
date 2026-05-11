const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('--- TRANSACTIONS IN DB ---');
db.all('SELECT reference, status, environment, customer_name, app_id FROM transactions ORDER BY created_at DESC LIMIT 5', (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        rows.forEach(r => {
            console.log(`Ref: ${r.reference} | Status: ${r.status} | Env: ${r.environment} | AppID: ${r.app_id}`);
        });
    }
    db.close();
});

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve('/opt/lampp/htdocs/Tzpay library/platform-backend/database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Querying transactions...');
db.all('SELECT id, reference, status, DATE(created_at) as date FROM transactions ORDER BY created_at DESC LIMIT 20', (err, rows) => {
    if (err) {
        console.error(err);
        process.exit(1);
    }
    console.table(rows);
    db.close();
});

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve('/opt/lampp/htdocs/Tzpay library/platform-backend/database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Listing developers...');

db.all('SELECT id, email FROM developers', (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.table(rows);
    }
    db.close();
});

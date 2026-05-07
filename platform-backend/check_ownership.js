const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve('/opt/lampp/htdocs/Tzpay library/platform-backend/database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Checking application ownership...');

db.all('SELECT id, name, developer_id FROM applications', (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.table(rows);
    }
    
    db.all('SELECT id, email FROM developers', (err, devRows) => {
        if (err) {
            console.error(err);
        } else {
            console.table(devRows);
        }
        db.close();
    });
});

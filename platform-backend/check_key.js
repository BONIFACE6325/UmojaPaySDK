const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const searchKey = 'tzp_live_58c2196696b0422c83329f79e8e2c050';

db.get('SELECT * FROM applications WHERE api_key = ?', [searchKey], (err, row) => {
    if (err) {
        console.error('Error:', err.message);
    } else if (row) {
        console.log('✅ KEY FOUND:', row.name, '| Env:', row.environment);
    } else {
        console.log('❌ KEY NOT FOUND in Database');
        console.log('Listing all valid keys instead:');
        db.all('SELECT name, api_key, api_secret FROM applications', (err2, rows) => {
            rows.forEach(r => console.log(`- ${r.name} | Key: ${r.api_key} | Secret: ${r.api_secret}`));
            db.close();
        });
        return;
    }
    db.close();
});

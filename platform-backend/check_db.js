const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = '/opt/lampp/htdocs/Tzpay library/platform-backend/database.sqlite';
const db = new sqlite3.Database(dbPath);

console.log('--- CHECKING WEBHOOK LOGS ---');
db.all('SELECT * FROM webhook_logs', [], (err, rows) => {
    if (err) {
        console.error('Error querying webhook_logs:', err.message);
    } else {
        console.log(`Total Logs Found: ${rows.length}`);
        rows.forEach(row => console.log(JSON.stringify(row)));
    }
    
    console.log('\n--- CHECKING TRANSACTIONS ---');
    db.all('SELECT id, reference, transaction_id FROM transactions LIMIT 5', [], (err, txns) => {
        if (err) console.error(err);
        else txns.forEach(t => console.log(JSON.stringify(t)));
        db.close();
    });
});

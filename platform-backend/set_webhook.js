const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve('/opt/lampp/htdocs/Tzpay library/platform-backend/database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Updating callback URLs to University Demo...');

db.run(`UPDATE applications SET callback_url = 'http://localhost:3000/callback'`, function(err) {
    if (err) {
        console.error("Error updating webhooks:", err.message);
    } else {
        console.log(`Successfully updated ${this.changes} application(s) to point to http://localhost:3000/callback`);
    }
    db.close();
});

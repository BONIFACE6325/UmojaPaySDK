
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

async function diagnose() {
    try {
        const dbPath = path.join(__dirname, 'platform-backend/src/database.sqlite');
        console.log('Target DB Path:', dbPath);

        const db = await open({
            filename: dbPath,
            driver: sqlite3.Database
        });

        const developers = await db.all('SELECT id, email FROM developers');
        console.log('Developers found:', developers.length);
        console.log(developers);

        const apps = await db.all('SELECT id, developer_id, name FROM applications');
        console.log('Applications found:', apps.length);
        console.log(apps);

        await db.close();
    } catch (e) {
        console.error('Diagnosis Failed:', e.message);
    }
}

diagnose();

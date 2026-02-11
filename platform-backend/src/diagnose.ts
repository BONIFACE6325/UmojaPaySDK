
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

async function diagnose() {
    try {
        const dbPath = path.join(__dirname, 'database.sqlite');
        console.log('Target DB Path:', dbPath);

        const db = await open({
            filename: dbPath,
            driver: sqlite3.Database
        });

        const developers = await db.all('SELECT id, email FROM developers');
        console.log('\n--- Developers ---');
        console.table(developers);

        const apps = await db.all('SELECT id, developer_id, name, api_key FROM applications');
        console.log('\n--- Applications ---');
        console.table(apps);

        await db.close();
    } catch (e: any) {
        console.error('Diagnosis Failed:', e.message);
    }
}

diagnose();

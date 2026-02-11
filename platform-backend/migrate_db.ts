import { getDb, initDb } from './src/core/db';

async function migrate() {
    console.log('--- STARTING MIGRATION ---');
    console.log('Initializing DB...');
    await initDb();
    const db = getDb();

    try {
        console.log('Attempting to add customer_name column...');
        await db.exec(`ALTER TABLE transactions ADD COLUMN customer_name TEXT;`);
        console.log('Added customer_name column successfully.');
    } catch (err: any) {
        console.log('Migration failed (maybe column exists?):', err.message);
    }

    console.log('--- MIGRATION COMPLETE ---');
}

migrate();

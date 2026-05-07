import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';

let db: Database;

export const initDb = async () => {
  // Standardize to the project root (one level up from src)
  const dbPath = path.resolve(__dirname, '../../database.sqlite');
  console.log(`[Database] Initializing at: ${dbPath}`);
  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS developers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      organization TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      developer_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      api_key TEXT UNIQUE NOT NULL,
      api_secret TEXT NOT NULL,
      callback_url TEXT,
      environment TEXT DEFAULT 'sandbox',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(developer_id) REFERENCES developers(id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT UNIQUE NOT NULL,
      amount INTEGER NOT NULL,
      phone TEXT NOT NULL,
      provider TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      app_id INTEGER NOT NULL,
      transaction_id TEXT,
      gateway_secret TEXT,
      FOREIGN KEY(app_id) REFERENCES applications(id)
    );

    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Ensure reference column exists in logs for older databases
    ALTER TABLE logs ADD COLUMN reference TEXT;

    -- Ensure gateway_secret exists for early adopters
    ALTER TABLE transactions ADD COLUMN gateway_secret TEXT;
    
    -- Add customer_name for better reporting
    ALTER TABLE transactions ADD COLUMN customer_name TEXT;
  `).catch(() => { }); // catch error if column already exists

  console.log('Database initialized');
  return db;
};

export const getDb = () => {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
};

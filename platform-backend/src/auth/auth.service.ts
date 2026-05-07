import { getDb } from '../core/db';
import { hashPassword, comparePassword } from '../core/crypto';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_key_123';

export class AuthService {
    async register(data: any) {
        const db = getDb();
        const { email, password, organization } = data;

        // Check if user exists
        const existing = await db.get('SELECT id FROM developers WHERE email = ?', email);
        if (existing) throw new Error('Email already registered');

        const hash = await hashPassword(password);
        const result = await db.run(
            'INSERT INTO developers (email, password_hash, organization) VALUES (?, ?, ?)',
            email, hash, organization
        );

        console.log(`[AuthService] Registered new developer: ${email} (ID: ${result.lastID})`);
        return { id: result.lastID, email };
    }

    async login(data: any) {
        const db = getDb();
        const { email, password } = data;
        console.log(`[AuthService] Login attempt: ${email}`);

        const dev = await db.get('SELECT * FROM developers WHERE email = ?', email);
        if (!dev) {
            console.log(`[AuthService] Login FAILED: User ${email} not found`);
            throw new Error('Invalid credentials');
        }

        const isValid = await comparePassword(password, dev.password_hash);
        if (!isValid) {
            console.log(`[AuthService] Login FAILED: Wrong password for ${email}`);
            throw new Error('Invalid credentials');
        }

        console.log(`[AuthService] Login SUCCESS: ${email}`);
        const token = jwt.sign({ id: dev.id, email: dev.email }, JWT_SECRET, { expiresIn: '24h' });
        return { token, developer: { id: dev.id, email: dev.email, organization: dev.organization } };
    }
}

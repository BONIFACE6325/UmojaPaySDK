import { Request, Response, NextFunction } from 'express';
import { getDb } from '../core/db';

export const validateApiKey = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Missing or invalid Authorization header' });
        }

        const apiKey = authHeader.split(' ')[1];
        const apiSecret = req.headers['x-api-secret'] as string;

        const db = getDb();

        // Find application by API Key AND Secret
        const app = await db.get('SELECT * FROM applications WHERE api_key = ? AND api_secret = ?', apiKey, apiSecret);

        if (!app) {
            const keyExists = await db.get('SELECT * FROM applications WHERE api_key = ?', apiKey);
            if (!keyExists) {
                console.warn(`[Auth] FAILED: API Key NOT FOUND in DB: ${apiKey}`);
                return res.status(403).json({ error: 'Invalid API Key' });
            }
            console.warn(`[Auth] FAILED: API Secret MISMATCH for key: ${apiKey}`);
            return res.status(403).json({ error: 'Invalid API Secret' });
        }

        // Attach to request
        (req as any).appContext = app;
        next();
    } catch (error) {
        console.error('Auth Middleware Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

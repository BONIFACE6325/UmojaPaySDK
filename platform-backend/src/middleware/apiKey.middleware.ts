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
            // For better debugging in sandbox, explain why it failed
            const keyExists = await db.get('SELECT id FROM applications WHERE api_key = ?', apiKey);
            if (!keyExists) {
                return res.status(403).json({ error: 'Invalid API Key' });
            }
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

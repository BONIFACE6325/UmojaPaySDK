import { Router } from 'express';
import { AuthService } from './auth.service';
import { AppService } from '../core/app.service';

const router = Router();
const authService = new AuthService();
const appService = new AppService();

router.post('/register', async (req, res) => {
    try {
        const result = await authService.register(req.body);
        res.status(201).json(result);
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const result = await authService.login(req.body);
        res.json(result);
    } catch (e: any) {
        res.status(401).json({ error: e.message });
    }
});

// Create Application (Protected, simplified for MVP - usually requires JWT)
// For now we will allow creating app immediately after login or just publicly for the demo?
// No, SRS says "Logged-in developer". So we need JWT middleware.
// For MVP speed, let's assume the frontend passes ID or we add JWT middleware.
// I'll add a simple JWT middleware here inline or separate.

import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_key_123';

const verifyToken = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        console.log('[Auth] Decoded Token User:', decoded);
        req.user = decoded;
        next();
    } catch (e) {
        console.error('[Auth] Token Validation Failed:', e);
        res.status(403).json({ error: 'Invalid token' });
    }
};

router.post('/apps', verifyToken, async (req: any, res) => {
    try {
        const developerId = req.user.id;
        const result = await appService.createApplication(developerId, req.body);
        res.status(201).json(result);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

router.get('/apps', verifyToken, async (req: any, res) => {
    try {
        const developerId = req.user.id;
        const result = await appService.getApplications(developerId);
        res.json(result);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

router.delete('/apps/:id', verifyToken, async (req: any, res) => {
    try {
        const developerId = req.user.id;
        const appId = Number(req.params.id);
        const result = await appService.deleteApplication(developerId, appId);
        res.json(result);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

router.patch('/apps/:id', verifyToken, async (req: any, res) => {
    try {
        const developerId = req.user.id;
        const appId = Number(req.params.id);
        const result = await appService.updateApplication(developerId, appId, req.body);
        res.json(result);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

export default router;

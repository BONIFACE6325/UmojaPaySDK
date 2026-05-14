import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import { initDb, getDb } from './core/db';
import authRoutes from './auth/auth.routes';
import gatewayRoutes from './gateway/gateway.routes';

const app = express();

// Hidden route to clear all data for demo reset
app.get('/api/clear-all', async (req, res) => {
    const db = getDb();
    try {
        await db.run('DELETE FROM transactions');
        await db.run('DELETE FROM logs');
        await db.run('DELETE FROM webhook_logs');
        res.json({ success: true, message: "Platform DB Cleared!" });
    } catch (e: any) {
        res.status(500).json({ success: false, error: e.message });
    }
});

const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Elite Request Logger (Filtered to show important things only)
app.use((req, res, next) => {
    // These paths are repetitive (polling) and clutter the console
    const skipLogs = ['/api/webhooks/logs', '/api/transactions', '/api/logs', '/health'];
    
    if (req.method === 'GET' && skipLogs.some(path => req.url.includes(path))) {
        return next();
    }
    
    const time = new Date().toISOString().split('T')[1].split('.')[0];
    console.log(`[${time}] ${req.method} ${req.url}`);
    next();
});

// Routes
app.use('/auth', authRoutes); // Developer Portal/SDK uses this
app.use('/api', gatewayRoutes); // SDK uses this with API Key

// Health Check
app.get('/health', (req, res) => res.json({ status: 'active', time: new Date().toISOString() }));

// Start Server
const server = app.listen(Number(PORT), '0.0.0.0', async () => {
    console.log(`\n🚀 TZPAY BACKEND STARTED`);
    console.log(`----------------------------------------`);
    console.log(`URL: http://0.0.0.0:${PORT}`);
    console.log(`Time: ${new Date().toISOString()}`);
    
    try {
        await initDb();
        console.log(`DB:  Successfully connected and initialized`);
    } catch (err) {
        console.error(`DB:  FAILED TO INITIALIZE!`, err);
    }
    console.log(`----------------------------------------\n`);
});

// Prevent process from exiting prematurely
server.on('error', (err) => {
    console.error('Server failed to start:', err);
});

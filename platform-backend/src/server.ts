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
    await db.run('DELETE FROM transactions');
    await db.run('DELETE FROM logs');
    res.send("<h1>Platform DB Cleared!</h1><p>All transactions and logs have been deleted.</p><a href='/'>Back to Dashboard</a>");
});

const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request Logger (Filtered)
app.use((req, res, next) => {
    const skipLogs = ['/api/transactions', '/api/logs', '/health'];
    if (req.method === 'GET' && skipLogs.some(path => req.url.includes(path))) {
        return next();
    }
    console.log(`[${new Date().toISOString().split('T')[1].split('.')[0]}] ${req.method} ${req.url}`);
    next();
});

// Routes
app.use('/auth', authRoutes); // Developer Portal/SDK uses this
app.use('/api', gatewayRoutes); // SDK uses this with API Key

// Health Check
app.get('/health', (req, res) => res.json({ status: 'active', time: new Date().toISOString() }));

// Start Server
const server = app.listen(PORT, async () => {
    console.log(`\n🚀 TZPAY BACKEND STARTED`);
    console.log(`----------------------------------------`);
    console.log(`URL: http://127.0.0.1:${PORT}`);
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

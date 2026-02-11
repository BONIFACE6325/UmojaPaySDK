import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import { initDb } from './core/db';
import authRoutes from './auth/auth.routes';
import gatewayRoutes from './gateway/gateway.routes';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/auth', authRoutes); // Developer Portal/SDK uses this
app.use('/api', gatewayRoutes); // SDK uses this with API Key

// Initialize DB and Start
initDb().then(() => {
    app.listen(PORT, () => {
        console.log(`TzPay Platform Backend [v1.0.1-WEBHOOK-FIX] running on http://localhost:${PORT}`);
        console.log(`- Startup Time: ${new Date().toISOString()}`);
        console.log(`- Auth/Dev API: /auth`);
        console.log(`- Gateway API:  /api/payment`);
    });
}).catch(err => {
    console.error('Failed to start server:', err);
});

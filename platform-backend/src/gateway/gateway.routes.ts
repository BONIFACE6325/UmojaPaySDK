import { Router } from 'express';
import { GatewayService } from './gateway.service';
import { validateApiKey } from '../middleware/apiKey.middleware';

const router = Router();
const gatewayService = new GatewayService();

// Protected by API Key
router.post('/payment', validateApiKey, async (req: any, res) => {
    console.log(`[Gateway] Incoming payment request from App ID: ${req.appContext.id} (Ref: ${req.body.reference})`);
    try {
        const result = await gatewayService.processPayment(req.body, req.appContext);
        res.json(result);
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});

// ClickPesa Webhook - No API Key validation (uses ClickPesa signature)
router.post('/webhooks/clickpesa', async (req, res) => {
    try {
        console.log(`[Webhook] Headers: ${JSON.stringify(req.headers)}`);
        await gatewayService.handleClickPesaWebhook(req.body);
        res.status(200).send('OK');
    } catch (e: any) {
        console.error(`[Webhook] Error: ${e.message}`);
        // Always return 200 or 202 to ClickPesa to avoid retries if it's a permanent error, 
        // but for debugging we can return 400
        res.status(400).send(e.message);
    }
});

router.get('/payment/:reference', validateApiKey, async (req: any, res) => {
    try {
        const result = await gatewayService.getTransaction(req.params.reference, req.appContext.id);
        if (!result) return res.status(404).json({ error: "Transaction not found" });
        res.json(result);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

// Sync Transaction Status (Manual/Poll)
router.post('/payment/:reference/sync', validateApiKey, async (req: any, res) => {
    try {
        const result = await gatewayService.syncTransactionStatus(req.params.reference, req.appContext.id);
        res.json(result);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

router.get('/transactions', validateApiKey, async (req: any, res) => {
    try {
        const environment = req.query.environment as string;
        const result = await gatewayService.getTransactions(req.appContext.id, environment);
        res.json(result);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

router.get('/transactions/:reference/logs', validateApiKey, async (req: any, res) => {
    try {
        const result = await gatewayService.getTransactionLogs(req.params.reference);
        res.json(result);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

// Real-time log buffer for Developer Portal
router.get('/logs', (req, res) => {
    res.json(GatewayService.getLogs());
});

router.get('/webhooks/logs', validateApiKey, async (req: any, res) => {
    try {
        const environment = req.query.environment as string;
        const result = await gatewayService.getWebhookLogs(req.appContext.id, environment);
        res.json(result);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

export default router;

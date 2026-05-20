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

// MSISDN Name Lookup (Verify credentials + return network info)
router.post('/lookup', validateApiKey, async (req: any, res) => {
    const { phone } = req.body;
    const environment = req.query.environment as string;

    // Get ClickPesa creds from headers
    const cpClientId = req.headers['x-cp-client-id'] as string;
    const cpApiKey = req.headers['x-cp-api-key'] as string;

    try {
        if (environment === 'live' && cpClientId && cpApiKey) {
            console.log(`[Lookup] Verifying credentials for ${phone} via ClickPesa...`);

            const baseUrl = 'https://api.clickpesa.com';

            // Get Token to verify credentials are valid
            const tokenRes = await axios({
                method: 'POST',
                url: `${baseUrl}/third-parties/generate-token`,
                headers: { 'client-id': cpClientId, 'api-key': cpApiKey },
                timeout: 10000
            });
            const tokenData = tokenRes.data as any;
            const token = tokenData.access_token || tokenData.token;

            if (!token) throw new Error('No token returned');

            // ClickPesa does not provide standalone MSISDN name lookup.
            // Return phone number formatted as the customer identifier.
            return res.json({ name: null, phone, verified: true });
        }

        // Sandbox fallback - return simulated name
        const names = ["AMANI J. MASSAWE", "ZUHURA H. SAIDI", "IBRAHIM K. BAKARI", "NEEMA S. MOLLEL", "BONIFACE L. MUSHI"];
        await new Promise(r => setTimeout(r, 800));
        res.json({ name: names[Math.floor(Math.random() * names.length)], phone, verified: true });
    } catch (e: any) {
        console.error(`[Lookup] Failed:`, e.response?.data || e.message);
        // Return phone without name - frontend will show phone as identifier
        res.json({ name: null, phone, verified: false });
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

router.delete('/transactions', validateApiKey, async (req: any, res) => {
    try {
        const environment = req.query.environment as string;
        const result = await gatewayService.clearTransactions(req.appContext.id, environment);
        res.json(result);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

router.delete('/transactions/:reference', validateApiKey, async (req: any, res) => {
    try {
        const result = await gatewayService.deleteTransaction(req.params.reference, req.appContext.id);
        res.json(result);
    } catch (e: any) {
        res.status(404).json({ error: e.message });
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

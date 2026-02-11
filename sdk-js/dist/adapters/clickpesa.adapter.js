"use strict";
/**
 * ClickPesa Adapter - Updated to match official API
 * Aggregator gateway supporting all Tanzania MNOs
 * API Docs: https://docs.clickpesa.com
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClickPesaAdapter = void 0;
const base_adapter_1 = require("./base.adapter");
const axios_1 = __importDefault(require("axios"));
const crypto_1 = __importDefault(require("crypto"));
class ClickPesaAdapter extends base_adapter_1.BaseAdapter {
    constructor(credentials, sandbox = false) {
        super(credentials);
        this.name = 'clickpesa';
        this.accessToken = null;
        this.tokenExpiry = 0;
        this.baseUrl = sandbox
            ? 'https://sandbox.clickpesa.com'
            : 'https://api.clickpesa.com';
    }
    validateCredentials() {
        const creds = this.credentials;
        return !!(creds.apiKey && creds.apiSecret);
    }
    /**
     * Get JWT access token (cached for reuse)
     */
    async getAccessToken() {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        // Return cached token if still valid
        if (this.accessToken && Date.now() < this.tokenExpiry) {
            return this.accessToken;
        }
        const creds = this.credentials;
        try {
            console.log(`[ClickPesa] Step 1: Requesting Token from ${this.baseUrl}/third-parties/generate-token`);
            let response;
            try {
                response = await (0, axios_1.default)({
                    method: 'POST',
                    url: `${this.baseUrl}/third-parties/generate-token`,
                    headers: {
                        'client-id': creds.apiKey,
                        'api-key': creds.apiSecret
                    },
                    timeout: 30000
                });
            }
            catch (tokenError) {
                console.error(`[ClickPesa] Primary token endpoint failed: ${(_a = tokenError.response) === null || _a === void 0 ? void 0 : _a.status}`);
                if (((_b = tokenError.response) === null || _b === void 0 ? void 0 : _b.status) === 401 || ((_c = tokenError.response) === null || _c === void 0 ? void 0 : _c.status) === 404 || ((_d = tokenError.response) === null || _d === void 0 ? void 0 : _d.status) === 400) {
                    console.log(`[ClickPesa] Falling back to ${this.baseUrl}/oauth/token...`);
                    response = await (0, axios_1.default)({
                        method: 'POST',
                        url: `${this.baseUrl}/oauth/token`,
                        headers: {
                            'client-id': creds.apiKey,
                            'api-key': creds.apiSecret
                        },
                        timeout: 30000
                    });
                }
                else {
                    throw tokenError;
                }
            }
            console.log('[ClickPesa] Token Response Data extracted.');
            let token = response.data.access_token || response.data.token || ((_e = response.data.data) === null || _e === void 0 ? void 0 : _e.token) || ((_f = response.data.data) === null || _f === void 0 ? void 0 : _f.accessToken);
            // Ensure token doesn't have double Bearer prefix
            if (token && token.toLowerCase().startsWith('bearer ')) {
                token = token.substring(7).trim();
            }
            this.accessToken = token;
            // Token typically expires in 1 hour, cache for 55 minutes to be safe
            this.tokenExpiry = Date.now() + (55 * 60 * 1000);
            return this.accessToken;
        }
        catch (error) {
            console.error('[ClickPesa] Auth Error:', ((_g = error.response) === null || _g === void 0 ? void 0 : _g.data) || error.message);
            throw new Error(`ClickPesa authentication failed: ${((_j = (_h = error.response) === null || _h === void 0 ? void 0 : _h.data) === null || _j === void 0 ? void 0 : _j.message) || error.message}`);
        }
    }
    /**
     * Generate checksum for request validation
     */
    generateChecksum(payload) {
        // ClickPesa checksum: SHA256 hash of JSON string of ALPHABETICALLY SORTED payload + API secret
        const creds = this.credentials;
        const sortedPayload = Object.keys(payload)
            .sort()
            .reduce((acc, key) => {
            acc[key] = payload[key];
            return acc;
        }, {});
        const dataString = JSON.stringify(sortedPayload);
        return crypto_1.default.createHmac('sha256', creds.apiSecret)
            .update(dataString)
            .digest('hex');
    }
    async requestPayment(request) {
        var _a, _b;
        if (!this.validateCredentials()) {
            throw new Error('ClickPesa credentials are missing or invalid');
        }
        // Validate input
        if (!this.isValidPhone(request.phone)) {
            throw new Error('Invalid phone number format. Use 255XXXXXXXXX');
        }
        if (!this.isValidAmount(request.amount)) {
            throw new Error('Invalid amount. Must be a positive number');
        }
        if (!request.reference) {
            throw new Error('Reference is required');
        }
        const phone = this.normalizePhone(request.phone);
        const token = await this.getAccessToken();
        // Build request payload
        // SANITIZE: ClickPesa requires strictly alphanumeric orderReference
        const sanitizedReference = request.reference.replace(/[^a-zA-Z0-9]/g, '');
        const payload = {
            amount: request.amount.toString(),
            currency: 'TZS',
            orderReference: sanitizedReference,
            phoneNumber: phone
        };
        // Add checksum
        const payloadWithChecksum = {
            ...payload,
            checksum: this.generateChecksum(payload)
        };
        try {
            const response = await axios_1.default.post(`${this.baseUrl}/third-parties/payments/initiate-ussd-push-request`, payloadWithChecksum, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000 // USSD push can take longer
            });
            const data = response.data;
            // Map ClickPesa response to standard format
            return {
                reference: request.reference,
                transactionId: data.id || data.transactionId,
                status: this.mapStatus(data.status),
                provider: this.detectProviderFromChannel(data.channel),
                message: data.status === 'PROCESSING'
                    ? 'USSD push sent to customer. Awaiting payment confirmation.'
                    : 'Payment initiated successfully'
            };
        }
        catch (error) {
            if (error.response) {
                const errorMsg = ((_a = error.response.data) === null || _a === void 0 ? void 0 : _a.message) || ((_b = error.response.data) === null || _b === void 0 ? void 0 : _b.error) || error.response.statusText;
                throw new Error(`ClickPesa payment failed: ${errorMsg}`);
            }
            throw new Error(`ClickPesa request failed: ${error.message}`);
        }
    }
    async queryStatus(reference) {
        var _a, _b, _c;
        const token = await this.getAccessToken();
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/third-parties/payments/${reference}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });
            const data = response.data;
            return {
                reference: data.orderReference || reference,
                transactionId: data.id,
                status: this.mapStatus(data.status),
                amount: parseFloat(data.collectedAmount || '0'),
                phone: data.phoneNumber,
                provider: this.detectProviderFromChannel(data.channel),
                completedAt: data.createdAt
            };
        }
        catch (error) {
            if (((_a = error.response) === null || _a === void 0 ? void 0 : _a.status) === 404) {
                throw new Error(`Transaction not found: ${reference}`);
            }
            throw new Error(`Status query failed: ${((_c = (_b = error.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.message) || error.message}`);
        }
    }
    /**
     * Map ClickPesa status to standard format
     */
    mapStatus(status) {
        if (!status)
            return 'PENDING';
        const normalized = status.toUpperCase();
        if (normalized === 'SUCCESS' || normalized === 'SETTLED')
            return 'SUCCESS';
        if (normalized === 'FAILED' || normalized === 'CANCELLED' || normalized === 'CANCELED')
            return 'FAILED';
        return 'PENDING'; // PROCESSING or any other status
    }
    /**
     * Detect provider from ClickPesa channel
     */
    detectProviderFromChannel(channel) {
        if (!channel)
            return 'unknown';
        const normalized = channel.toLowerCase().replace(/[-_\s]/g, '');
        if (normalized.includes('mpesa') || normalized.includes('vodacom'))
            return 'mpesa';
        if (normalized.includes('tigo'))
            return 'tigopesa';
        if (normalized.includes('airtel'))
            return 'airtel';
        if (normalized.includes('halo'))
            return 'halotel';
        return channel; // Return original if can't detect
    }
    /**
     * Verify webhook signature (for callback validation)
     * @param payload - The webhook payload received
     * @param signature - The signature sent in webhook headers
     */
    verifyWebhook(payload, signature) {
        const expectedSignature = this.generateChecksum(payload);
        return crypto_1.default.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
    }
}
exports.ClickPesaAdapter = ClickPesaAdapter;

"use strict";
/**
 * Selcom Pay Adapter
 * Aggregator gateway supporting Tanzania mobile money and utility payments
 * API Docs: https://selcom-developers.github.io/apidocs/
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SelcomAdapter = void 0;
const base_adapter_1 = require("./base.adapter");
const axios_1 = __importDefault(require("axios"));
const crypto_1 = __importDefault(require("crypto"));
class SelcomAdapter extends base_adapter_1.BaseAdapter {
    constructor(credentials, sandbox = false) {
        super(credentials);
        this.name = 'selcom';
        this.baseUrl = sandbox
            ? 'https://apigwtest.selcommobile.com'
            : 'https://apigw.selcommobile.com';
    }
    validateCredentials() {
        const creds = this.credentials;
        return !!(creds.apiKey && creds.apiSecret && creds.vendorId);
    }
    /**
     * Generate Selcom authorization signature
     */
    generateSignature(timestamp) {
        const creds = this.credentials;
        // Selcom signature: HMAC-SHA256(timestamp, API Secret)
        return crypto_1.default.createHmac('sha256', creds.apiSecret)
            .update(timestamp)
            .digest('hex');
    }
    async requestPayment(request) {
        var _a;
        if (!this.validateCredentials()) {
            throw new Error('Selcom credentials are missing or invalid');
        }
        // Validate input
        if (!this.isValidPhone(request.phone)) {
            throw new Error('Invalid phone number format. Use 255XXXXXXXXX');
        }
        if (!this.isValidAmount(request.amount)) {
            throw new Error('Invalid amount. Must be a positive number');
        }
        const creds = this.credentials;
        const phone = this.normalizePhone(request.phone);
        const timestamp = Math.floor(Date.now() / 1000).toString();
        const signature = this.generateSignature(timestamp);
        // Build request payload for USSD Push
        const payload = {
            vendor: creds.vendorId,
            order_id: request.reference,
            buyer_email: 'customer@example.com', // Optional
            buyer_name: 'Customer',
            buyer_phone: phone,
            amount: request.amount,
            currency: 'TZS',
            payment_methods: ['MPESA', 'TIGOPESA', 'AIRTELMONEY', 'HALOPESA'], // All MNOs
            redirect_url: '', // Not needed for USSD push
            cancel_url: '',
            webhook: '' // Callback URL (optional)
        };
        try {
            const response = await axios_1.default.post(`${this.baseUrl}/checkout/create-order`, payload, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `SELCOM ${creds.apiKey}`,
                    'Digest-Method': 'HS256',
                    'Digest': signature,
                    'Timestamp': timestamp
                },
                timeout: 30000
            });
            const data = response.data;
            return {
                reference: request.reference,
                transactionId: data.order_id || data.transid,
                status: this.mapStatus(data.payment_status || data.status),
                provider: this.detectProviderFromPhone(phone),
                message: 'Payment request sent successfully'
            };
        }
        catch (error) {
            if (error.response) {
                const errorMsg = ((_a = error.response.data) === null || _a === void 0 ? void 0 : _a.message) || error.response.statusText;
                throw new Error(`Selcom payment failed: ${errorMsg}`);
            }
            throw new Error(`Selcom request failed: ${error.message}`);
        }
    }
    async queryStatus(reference) {
        var _a, _b, _c;
        const creds = this.credentials;
        const timestamp = Math.floor(Date.now() / 1000).toString();
        const signature = this.generateSignature(timestamp);
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/checkout/order-status`, {
                params: {
                    order_id: reference
                },
                headers: {
                    'Authorization': `SELCOM ${creds.apiKey}`,
                    'Digest-Method': 'HS256',
                    'Digest': signature,
                    'Timestamp': timestamp
                },
                timeout: 10000
            });
            const data = response.data;
            return {
                reference: reference,
                transactionId: data.transid,
                status: this.mapStatus(data.payment_status || data.status),
                amount: parseFloat(data.amount || '0'),
                phone: data.msisdn,
                provider: data.channel,
                completedAt: data.created_at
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
     * Map Selcom status to standard format
     */
    mapStatus(status) {
        if (!status)
            return 'PENDING';
        const normalized = status.toUpperCase();
        if (normalized === 'COMPLETED' || normalized === 'SUCCESS')
            return 'SUCCESS';
        if (normalized === 'FAILED' || normalized === 'CANCELLED')
            return 'FAILED';
        return 'PENDING'; // PENDING or PROCESSING
    }
    /**
     * Detect provider from phone prefix
     */
    detectProviderFromPhone(phone) {
        const prefix = phone.substring(3, 5);
        const prefixMap = {
            '74': 'mpesa', '75': 'mpesa', '76': 'mpesa',
            '71': 'tigopesa', '65': 'tigopesa', '67': 'tigopesa',
            '68': 'airtel', '69': 'airtel', '78': 'airtel',
            '62': 'halotel', '61': 'halotel'
        };
        return prefixMap[prefix] || 'unknown';
    }
}
exports.SelcomAdapter = SelcomAdapter;

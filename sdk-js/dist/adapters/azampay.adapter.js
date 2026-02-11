"use strict";
/**
 * AzamPay Adapter
 * Aggregator gateway supporting Tanzania mobile money operators
 * API Docs: https://developers.azampay.co.tz
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AzamPayAdapter = void 0;
const base_adapter_1 = require("./base.adapter");
const axios_1 = __importDefault(require("axios"));
class AzamPayAdapter extends base_adapter_1.BaseAdapter {
    constructor(credentials, sandbox = false) {
        super(credentials);
        this.name = 'azampay';
        this.accessToken = null;
        this.tokenExpiry = 0;
        this.baseUrl = sandbox
            ? 'https://sandbox.azampay.co.tz'
            : 'https://checkout.azampay.co.tz';
    }
    validateCredentials() {
        const creds = this.credentials;
        return !!(creds.appName && creds.clientId && creds.clientSecret);
    }
    /**
     * Get access token (cached for reuse)
     */
    async getAccessToken() {
        var _a, _b, _c;
        // Return cached token if still valid
        if (this.accessToken && Date.now() < this.tokenExpiry) {
            return this.accessToken;
        }
        const creds = this.credentials;
        try {
            const response = await axios_1.default.post(`${this.baseUrl}/AppRegistration/GenerateToken`, {
                appName: creds.appName,
                clientId: creds.clientId,
                clientSecret: creds.clientSecret
            }, {
                headers: {
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });
            this.accessToken = ((_a = response.data.data) === null || _a === void 0 ? void 0 : _a.accessToken) || response.data.accessToken;
            // Token typically expires in 1 hour
            this.tokenExpiry = Date.now() + (55 * 60 * 1000);
            return this.accessToken;
        }
        catch (error) {
            throw new Error(`AzamPay authentication failed: ${((_c = (_b = error.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.message) || error.message}`);
        }
    }
    async requestPayment(request) {
        var _a, _b;
        if (!this.validateCredentials()) {
            throw new Error('AzamPay credentials are missing or invalid');
        }
        // Validate input
        if (!this.isValidPhone(request.phone)) {
            throw new Error('Invalid phone number format. Use 255XXXXXXXXX');
        }
        if (!this.isValidAmount(request.amount)) {
            throw new Error('Invalid amount. Must be a positive number');
        }
        const phone = this.normalizePhone(request.phone);
        const token = await this.getAccessToken();
        const provider = this.detectMNO(phone);
        // Build request payload for MNO checkout
        const payload = {
            accountNumber: phone,
            amount: request.amount.toString(),
            currency: 'TZS',
            externalId: request.reference,
            provider: provider.toUpperCase() // MPESA, TIGOPESA, AIRTEL, HALOPESA
        };
        try {
            const response = await axios_1.default.post(`${this.baseUrl}/api/v1/partner/mno-checkout/request`, payload, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000
            });
            const data = response.data;
            return {
                reference: request.reference,
                transactionId: data.transactionId || ((_a = data.data) === null || _a === void 0 ? void 0 : _a.transactionId),
                status: 'PENDING', // AzamPay returns async
                provider: provider,
                message: data.message || 'Payment request sent to customer device'
            };
        }
        catch (error) {
            if (error.response) {
                const errorMsg = ((_b = error.response.data) === null || _b === void 0 ? void 0 : _b.message) || error.response.statusText;
                throw new Error(`AzamPay payment failed: ${errorMsg}`);
            }
            throw new Error(`AzamPay request failed: ${error.message}`);
        }
    }
    async queryStatus(reference) {
        var _a, _b, _c, _d;
        const token = await this.getAccessToken();
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/api/v1/partner/payment/${reference}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });
            const data = response.data.data || response.data;
            return {
                reference: reference,
                transactionId: data.transactionId,
                status: this.mapStatus(data.status),
                amount: parseFloat(data.amount || '0'),
                phone: data.accountNumber,
                provider: (_a = data.provider) === null || _a === void 0 ? void 0 : _a.toLowerCase(),
                completedAt: data.createdAt || data.timestamp
            };
        }
        catch (error) {
            if (((_b = error.response) === null || _b === void 0 ? void 0 : _b.status) === 404) {
                throw new Error(`Transaction not found: ${reference}`);
            }
            throw new Error(`Status query failed: ${((_d = (_c = error.response) === null || _c === void 0 ? void 0 : _c.data) === null || _d === void 0 ? void 0 : _d.message) || error.message}`);
        }
    }
    /**
     * Map AzamPay status to standard format
     */
    mapStatus(status) {
        if (!status)
            return 'PENDING';
        const normalized = status.toUpperCase();
        if (normalized === 'SUCCESS' || normalized === 'SUCCESSFUL' || normalized === 'COMPLETED')
            return 'SUCCESS';
        if (normalized === 'FAILED' || normalized === 'FAIL' || normalized === 'CANCELED')
            return 'FAILED';
        return 'PENDING';
    }
    /**
     * Detect MNO from phone prefix
     */
    detectMNO(phone) {
        const prefix = phone.substring(3, 5);
        const prefixMap = {
            '74': 'mpesa', '75': 'mpesa', '76': 'mpesa',
            '71': 'tigopesa', '65': 'tigopesa', '67': 'tigopesa',
            '68': 'airtel', '69': 'airtel', '78': 'airtel',
            '62': 'halopesa', '61': 'halopesa'
        };
        const mno = prefixMap[prefix];
        if (!mno) {
            throw new Error(`Unsupported phone prefix: ${prefix}. Cannot determine MNO.`);
        }
        return mno;
    }
}
exports.AzamPayAdapter = AzamPayAdapter;

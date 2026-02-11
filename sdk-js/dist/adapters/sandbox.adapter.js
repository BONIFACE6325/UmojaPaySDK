"use strict";
/**
 * Sandbox Adapter
 * Provides simulated payment responses for testing (no real money, no credentials needed)
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SandboxAdapter = void 0;
const base_adapter_1 = require("./base.adapter");
const axios_1 = __importDefault(require("axios"));
class SandboxAdapter extends base_adapter_1.BaseAdapter {
    constructor(gatewayUrl = 'http://localhost:4000/api') {
        super({});
        this.name = 'sandbox';
        this.gatewayUrl = gatewayUrl;
    }
    validateCredentials() {
        // Sandbox doesn't need credentials
        return true;
    }
    async requestPayment(request) {
        // Validate input
        if (!this.isValidPhone(request.phone)) {
            throw new Error('Invalid phone number format. Use 255XXXXXXXXX or 0XXXXXXXXX');
        }
        if (!this.isValidAmount(request.amount)) {
            throw new Error('Invalid amount. Must be a positive number');
        }
        if (!request.reference) {
            throw new Error('Reference is required');
        }
        // Call sandbox gateway
        try {
            const response = await axios_1.default.post(`${this.gatewayUrl}/payment`, {
                phone: this.normalizePhone(request.phone),
                amount: request.amount,
                reference: request.reference
                // No provider needed - auto-detected by backend
            }, {
                headers: {
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });
            return response.data;
        }
        catch (error) {
            if (error.response) {
                throw new Error(`Payment failed: ${error.response.data.error || error.response.statusText}`);
            }
            throw new Error(`Payment failed: ${error.message}`);
        }
    }
    async queryStatus(reference) {
        var _a;
        try {
            const response = await axios_1.default.get(`${this.gatewayUrl}/payment/${reference}`, {
                timeout: 5000
            });
            return response.data;
        }
        catch (error) {
            if (((_a = error.response) === null || _a === void 0 ? void 0 : _a.status) === 404) {
                throw new Error(`Transaction not found: ${reference}`);
            }
            throw new Error(`Query failed: ${error.message}`);
        }
    }
}
exports.SandboxAdapter = SandboxAdapter;

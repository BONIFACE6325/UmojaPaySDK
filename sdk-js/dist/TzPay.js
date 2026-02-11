"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TzPay = void 0;
const sandbox_adapter_1 = require("./adapters/sandbox.adapter");
const clickpesa_adapter_1 = require("./adapters/clickpesa.adapter");
const selcom_adapter_1 = require("./adapters/selcom.adapter");
const azampay_adapter_1 = require("./adapters/azampay.adapter");
/**
 * TzPay SDK - Tanzania Mobile Money Integration Library
 *
 * Supports:
 * - Sandbox testing (zero configuration)
 * - Production with ClickPesa, Selcom, AzamPay (aggregators)
 * - Production with direct MNO integrations (M-Pesa, Tigo, Airtel, Halotel)
 */
class TzPay {
    constructor(config) {
        this.config = config;
        this.adapter = this.selectAdapter();
        // Validate adapter
        if (!this.adapter.validateCredentials()) {
            throw new Error(`Invalid credentials for ${this.adapter.name}`);
        }
    }
    /**
     * Request a payment from a customer
     */
    async requestPayment(request) {
        return this.adapter.requestPayment(request);
    }
    /**
     * Query the status of a transaction
     */
    async queryStatus(reference) {
        return this.adapter.queryStatus(reference);
    }
    /**
     * Select the appropriate adapter based on configuration
     */
    selectAdapter() {
        var _a, _b, _c;
        // SANDBOX MODE: Use simulation
        if (this.config.environment === 'sandbox') {
            return new sandbox_adapter_1.SandboxAdapter(this.config.gatewayUrl);
        }
        // PRODUCTION MODE: Select based on available credentials
        // Priority 1: Aggregator Gateways (easier for developers)
        if ((_a = this.config.gateway) === null || _a === void 0 ? void 0 : _a.clickpesa) {
            return new clickpesa_adapter_1.ClickPesaAdapter(this.config.gateway.clickpesa, false);
        }
        if ((_b = this.config.gateway) === null || _b === void 0 ? void 0 : _b.selcom) {
            return new selcom_adapter_1.SelcomAdapter(this.config.gateway.selcom, false);
        }
        if ((_c = this.config.gateway) === null || _c === void 0 ? void 0 : _c.azampay) {
            return new azampay_adapter_1.AzamPayAdapter(this.config.gateway.azampay, false);
        }
        // Priority 2: Direct MNO integrations
        if (this.config.mno) {
            // For now, throw an error - we'll implement these later
            throw new Error('Direct MNO adapters not yet implemented. Please use an aggregator gateway like ClickPesa.');
        }
        throw new Error('No valid credentials found. Either use sandbox mode or provide gateway/MNO credentials.');
    }
    /**
     * Get current environment
     */
    getEnvironment() {
        return this.config.environment;
    }
    /**
     * Get active adapter name
     */
    getAdapter() {
        return this.adapter.name;
    }
}
exports.TzPay = TzPay;
// Re-export types for convenience
__exportStar(require("./types/credentials"), exports);

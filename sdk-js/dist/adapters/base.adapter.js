"use strict";
/**
 * Base Payment Adapter Interface
 * All payment providers (MNO and Gateways) must implement this interface
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseAdapter = void 0;
/**
 * Base adapter class with common functionality
 */
class BaseAdapter {
    constructor(credentials) {
        this.credentials = credentials;
    }
    /**
     * Helper: Format phone number to Tanzania standard (255XXXXXXXXX)
     */
    normalizePhone(phone) {
        let normalized = phone.replace(/[\s\+\-]/g, '');
        if (normalized.startsWith('0')) {
            normalized = '255' + normalized.substring(1);
        }
        else if (!normalized.startsWith('255')) {
            normalized = '255' + normalized;
        }
        return normalized;
    }
    /**
     * Helper: Validate phone number format
     */
    isValidPhone(phone) {
        const normalized = this.normalizePhone(phone);
        return /^255[67]\d{8}$/.test(normalized);
    }
    /**
     * Helper: Validate amount
     */
    isValidAmount(amount) {
        return amount > 0 && Number.isFinite(amount);
    }
}
exports.BaseAdapter = BaseAdapter;

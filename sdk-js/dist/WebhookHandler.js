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
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhookHandler = void 0;
const crypto = __importStar(require("crypto"));
class WebhookHandler {
    /**
     * Recursively sorts object keys alphabetically for canonicalization
     * as required by ClickPesa signature verification
     */
    static canonicalize(obj) {
        if (obj === null || typeof obj !== 'object')
            return obj;
        if (Array.isArray(obj)) {
            return obj.map(WebhookHandler.canonicalize);
        }
        return Object.keys(obj)
            .sort()
            .reduce((acc, key) => {
            acc[key] = WebhookHandler.canonicalize(obj[key]);
            return acc;
        }, {});
    }
    /**
     * Verifies the ClickPesa webhook signature
     * @param apiSecret - Your ClickPesa API Key (the secret one)
     * @param payload - The raw JSON body received from the webhook
     */
    static verifyClickPesaSignature(apiSecret, payload) {
        const receivedChecksum = payload.checksum;
        if (!receivedChecksum) {
            return false;
        }
        // 1. Prepare payload by excluding checksum and checksumMethod fields
        const { checksum, checksumMethod, ...dataToVerify } = payload;
        // 2. Canonicalize and serialize to a compact JSON string
        const canonicalPayload = WebhookHandler.canonicalize(dataToVerify);
        const payloadString = JSON.stringify(canonicalPayload);
        // 3. Recompute HMAC-SHA256
        const hmac = crypto.createHmac('sha256', apiSecret);
        hmac.update(payloadString);
        const computedChecksum = hmac.digest('hex');
        // 4. Case-insensitive comparison
        return computedChecksum.toLowerCase() === receivedChecksum.toLowerCase();
    }
}
exports.WebhookHandler = WebhookHandler;

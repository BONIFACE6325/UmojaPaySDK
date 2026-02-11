import * as crypto from 'crypto';
import { ClickPesaCredentials } from './types/credentials';

export class WebhookHandler {
    /**
     * Recursively sorts object keys alphabetically for canonicalization
     * as required by ClickPesa signature verification
     */
    private static canonicalize(obj: any): any {
        if (obj === null || typeof obj !== 'object') return obj;
        if (Array.isArray(obj)) {
            return obj.map(WebhookHandler.canonicalize);
        }
        return Object.keys(obj)
            .sort()
            .reduce((acc: any, key: string) => {
                acc[key] = WebhookHandler.canonicalize(obj[key]);
                return acc;
            }, {});
    }

    /**
     * Verifies the ClickPesa webhook signature
     * @param apiSecret - Your ClickPesa API Key (the secret one)
     * @param payload - The raw JSON body received from the webhook
     */
    static verifyClickPesaSignature(apiSecret: string, payload: any): boolean {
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

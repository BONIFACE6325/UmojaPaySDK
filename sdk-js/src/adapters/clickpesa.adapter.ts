/**
 * ClickPesa Adapter - Updated to match official API
 * Aggregator gateway supporting all Tanzania MNOs
 * API Docs: https://docs.clickpesa.com
 */

import { BaseAdapter } from './base.adapter';
import { PaymentRequest, PaymentResponse, StatusResponse, ClickPesaCredentials } from '../types/credentials';
import axios from 'axios';
import crypto from 'crypto';

export class ClickPesaAdapter extends BaseAdapter {
    name = 'clickpesa';
    private baseUrl: string;
    private accessToken: string | null = null;
    private tokenExpiry: number = 0;

    constructor(credentials: ClickPesaCredentials, sandbox: boolean = false) {
        super(credentials);
        this.baseUrl = sandbox
            ? 'https://sandbox.clickpesa.com'
            : 'https://api.clickpesa.com';
    }

    validateCredentials(): boolean {
        const creds = this.credentials as ClickPesaCredentials;
        return !!(creds.apiKey && creds.apiSecret);
    }

    /**
     * Get JWT access token (cached for reuse)
     */
    private async getAccessToken(): Promise<string> {
        // Return cached token if still valid
        if (this.accessToken && Date.now() < this.tokenExpiry) {
            return this.accessToken;
        }

        const creds = this.credentials as ClickPesaCredentials;

        try {
            console.log(`[ClickPesa] Step 1: Requesting Token from ${this.baseUrl}/third-parties/generate-token`);
            let response: any;
            try {
                response = await axios({
                    method: 'POST',
                    url: `${this.baseUrl}/third-parties/generate-token`,
                    headers: {
                        'client-id': creds.apiKey,
                        'api-key': creds.apiSecret
                    },
                    timeout: 30000
                });
            } catch (tokenError: any) {
                console.error(`[ClickPesa] Primary token endpoint failed: ${tokenError.response?.status}`);
                if (tokenError.response?.status === 401 || tokenError.response?.status === 404 || tokenError.response?.status === 400) {
                    console.log(`[ClickPesa] Falling back to ${this.baseUrl}/oauth/token...`);
                    response = await axios({
                        method: 'POST',
                        url: `${this.baseUrl}/oauth/token`,
                        headers: {
                            'client-id': creds.apiKey,
                            'api-key': creds.apiSecret
                        },
                        timeout: 30000
                    });
                } else {
                    throw tokenError;
                }
            }

            console.log('[ClickPesa] Token Response Data extracted.');
            const data: any = response.data;
            let token = data.access_token || data.token || data.data?.token || data.data?.accessToken;

            // Ensure token doesn't have double Bearer prefix
            if (token && token.toLowerCase().startsWith('bearer ')) {
                token = token.substring(7).trim();
            }

            this.accessToken = token;
            // Token typically expires in 1 hour, cache for 55 minutes to be safe
            this.tokenExpiry = Date.now() + (55 * 60 * 1000);

            return this.accessToken!;
        } catch (error: any) {
            console.error('[ClickPesa] Auth Error:', error.response?.data || error.message);
            throw new Error(`ClickPesa authentication failed: ${error.response?.data?.message || error.message}`);
        }
    }

    /**
     * Generate checksum for request validation
     */
    private generateChecksum(payload: any): string {
        // ClickPesa checksum: SHA256 hash of JSON string of ALPHABETICALLY SORTED payload + API secret
        const creds = this.credentials as ClickPesaCredentials;

        const sortedPayload = Object.keys(payload)
            .sort()
            .reduce((acc: any, key: string) => {
                acc[key] = (payload as any)[key];
                return acc;
            }, {});

        const dataString = JSON.stringify(sortedPayload);
        return crypto.createHmac('sha256', creds.apiSecret)
            .update(dataString)
            .digest('hex');
    }

    async requestPayment(request: PaymentRequest): Promise<PaymentResponse> {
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
            const response = await axios.post(
                `${this.baseUrl}/third-parties/payments/initiate-ussd-push-request`,
                payloadWithChecksum,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 30000 // USSD push can take longer
                }
            );

            const data: any = response.data;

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
        } catch (error: any) {
            if (error.response) {
                const errorMsg = error.response.data?.message || error.response.data?.error || error.response.statusText;
                throw new Error(`ClickPesa payment failed: ${errorMsg}`);
            }
            throw new Error(`ClickPesa request failed: ${error.message}`);
        }
    }

    async queryStatus(reference: string): Promise<StatusResponse> {
        const token = await this.getAccessToken();

        try {
            const response = await axios.get(
                `${this.baseUrl}/third-parties/payments/${reference}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 10000
                }
            );

            const responseData: any = response.data;
            let targetData: any = responseData;

            // ClickPesa status query returns an array
            if (Array.isArray(responseData)) {
                if (responseData.length === 0) throw new Error(`Transaction not found: ${reference}`);
                targetData = responseData[0];
            }

            return {
                reference: targetData.orderReference || reference,
                transactionId: targetData.id,
                status: this.mapStatus(targetData.status),
                amount: parseFloat(targetData.collectedAmount || '0'),
                phone: targetData.phoneNumber || targetData.paymentPhoneNumber,
                provider: this.detectProviderFromChannel(targetData.channel),
                completedAt: targetData.updatedAt || targetData.createdAt,
                customerName: targetData.customer?.customerName || targetData.customerName || null
            };
        } catch (error: any) {
            if (error.response?.status === 404) {
                throw new Error(`Transaction not found: ${reference}`);
            }
            throw new Error(`Status query failed: ${error.response?.data?.message || error.message}`);
        }
    }

    /**
     * Map ClickPesa status to standard format
     */
    private mapStatus(status: string): 'PENDING' | 'SUCCESS' | 'FAILED' {
        if (!status) return 'PENDING';

        const normalized = status.toUpperCase();

        const SUCCESS_STATUSES = ['SUCCESS', 'SETTLED', 'COMPLETED'];
        const PENDING_STATUSES = ['PENDING', 'PROCESSING', 'INITIATED', 'QUEUED'];

        if (SUCCESS_STATUSES.includes(normalized)) return 'SUCCESS';
        if (PENDING_STATUSES.includes(normalized)) return 'PENDING';

        return 'FAILED'; // Handles CANCELLED, REJECTED, TIMEOUT, etc.
    }

    /**
     * Detect provider from ClickPesa channel
     */
    private detectProviderFromChannel(channel: string): string {
        if (!channel) return 'unknown';

        const normalized = channel.toLowerCase().replace(/[-_\s]/g, '');

        if (normalized.includes('mpesa') || normalized.includes('vodacom')) return 'mpesa';
        if (normalized.includes('tigo')) return 'tigopesa';
        if (normalized.includes('airtel')) return 'airtel';
        if (normalized.includes('halo')) return 'halotel';

        return channel; // Return original if can't detect
    }

    /**
     * Verify webhook signature (for callback validation)
     * @param payload - The webhook payload received
     * @param signature - The signature sent in webhook headers
     */
    verifyWebhook(payload: any, signature: string): boolean {
        const expectedSignature = this.generateChecksum(payload);
        return crypto.timingSafeEqual(
            Buffer.from(signature),
            Buffer.from(expectedSignature)
        );
    }
}

/**
 * Selcom Pay Adapter
 * Aggregator gateway supporting Tanzania mobile money and utility payments
 * API Docs: https://selcom-developers.github.io/apidocs/
 */

import { BaseAdapter } from './base.adapter';
import { PaymentRequest, PaymentResponse, StatusResponse, SelcomCredentials } from '../types/credentials';
import axios from 'axios';
import crypto from 'crypto';

export class SelcomAdapter extends BaseAdapter {
    name = 'selcom';
    private baseUrl: string;

    constructor(credentials: SelcomCredentials, sandbox: boolean = false) {
        super(credentials);
        this.baseUrl = sandbox
            ? 'https://apigwtest.selcommobile.com'
            : 'https://apigw.selcommobile.com';
    }

    validateCredentials(): boolean {
        const creds = this.credentials as SelcomCredentials;
        return !!(creds.apiKey && creds.apiSecret && creds.vendorId);
    }

    /**
     * Generate Selcom authorization signature
     */
    private generateSignature(timestamp: string): string {
        const creds = this.credentials as SelcomCredentials;
        // Selcom signature: HMAC-SHA256(timestamp, API Secret)
        return crypto.createHmac('sha256', creds.apiSecret)
            .update(timestamp)
            .digest('hex');
    }

    async requestPayment(request: PaymentRequest): Promise<PaymentResponse> {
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

        const creds = this.credentials as SelcomCredentials;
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
            const response = await axios.post(
                `${this.baseUrl}/checkout/create-order`,
                payload,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `SELCOM ${creds.apiKey}`,
                        'Digest-Method': 'HS256',
                        'Digest': signature,
                        'Timestamp': timestamp
                    },
                    timeout: 30000
                }
            );

            const data = response.data;

            return {
                reference: request.reference,
                transactionId: data.order_id || data.transid,
                status: this.mapStatus(data.payment_status || data.status),
                provider: this.detectProviderFromPhone(phone),
                message: 'Payment request sent successfully'
            };
        } catch (error: any) {
            if (error.response) {
                const errorMsg = error.response.data?.message || error.response.statusText;
                throw new Error(`Selcom payment failed: ${errorMsg}`);
            }
            throw new Error(`Selcom request failed: ${error.message}`);
        }
    }

    async queryStatus(reference: string): Promise<StatusResponse> {
        const creds = this.credentials as SelcomCredentials;
        const timestamp = Math.floor(Date.now() / 1000).toString();
        const signature = this.generateSignature(timestamp);

        try {
            const response = await axios.get(
                `${this.baseUrl}/checkout/order-status`,
                {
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
                }
            );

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
        } catch (error: any) {
            if (error.response?.status === 404) {
                throw new Error(`Transaction not found: ${reference}`);
            }
            throw new Error(`Status query failed: ${error.response?.data?.message || error.message}`);
        }
    }

    /**
     * Map Selcom status to standard format
     */
    private mapStatus(status: string): 'PENDING' | 'SUCCESS' | 'FAILED' {
        if (!status) return 'PENDING';

        const normalized = status.toUpperCase();

        if (normalized === 'COMPLETED' || normalized === 'SUCCESS') return 'SUCCESS';
        if (normalized === 'FAILED' || normalized === 'CANCELLED') return 'FAILED';
        return 'PENDING'; // PENDING or PROCESSING
    }

    /**
     * Detect provider from phone prefix
     */
    private detectProviderFromPhone(phone: string): string {
        const prefix = phone.substring(3, 5);
        const prefixMap: Record<string, string> = {
            '74': 'mpesa', '75': 'mpesa', '76': 'mpesa',
            '71': 'tigopesa', '65': 'tigopesa', '67': 'tigopesa',
            '68': 'airtel', '69': 'airtel', '78': 'airtel',
            '62': 'halotel', '61': 'halotel'
        };
        return prefixMap[prefix] || 'unknown';
    }
}

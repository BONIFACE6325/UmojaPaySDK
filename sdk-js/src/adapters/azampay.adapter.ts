/**
 * AzamPay Adapter
 * Aggregator gateway supporting Tanzania mobile money operators
 * API Docs: https://developers.azampay.co.tz
 */

import { BaseAdapter } from './base.adapter';
import { PaymentRequest, PaymentResponse, StatusResponse, AzamPayCredentials } from '../types/credentials';
import axios from 'axios';

export class AzamPayAdapter extends BaseAdapter {
    name = 'azampay';
    private baseUrl: string;
    private accessToken: string | null = null;
    private tokenExpiry: number = 0;

    constructor(credentials: AzamPayCredentials, sandbox: boolean = false) {
        super(credentials);
        this.baseUrl = sandbox
            ? 'https://sandbox.azampay.co.tz'
            : 'https://checkout.azampay.co.tz';
    }

    validateCredentials(): boolean {
        const creds = this.credentials as AzamPayCredentials;
        return !!(creds.appName && creds.clientId && creds.clientSecret);
    }

    /**
     * Get access token (cached for reuse)
     */
    private async getAccessToken(): Promise<string> {
        // Return cached token if still valid
        if (this.accessToken && Date.now() < this.tokenExpiry) {
            return this.accessToken;
        }

        const creds = this.credentials as AzamPayCredentials;

        try {
            const response = await axios.post(
                `${this.baseUrl}/AppRegistration/GenerateToken`,
                {
                    appName: creds.appName,
                    clientId: creds.clientId,
                    clientSecret: creds.clientSecret
                },
                {
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    timeout: 10000
                }
            );

            this.accessToken = response.data.data?.accessToken || response.data.accessToken;
            // Token typically expires in 1 hour
            this.tokenExpiry = Date.now() + (55 * 60 * 1000);

            return this.accessToken!;
        } catch (error: any) {
            throw new Error(`AzamPay authentication failed: ${error.response?.data?.message || error.message}`);
        }
    }

    async requestPayment(request: PaymentRequest): Promise<PaymentResponse> {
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
            const response = await axios.post(
                `${this.baseUrl}/api/v1/partner/mno-checkout/request`,
                payload,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 30000
                }
            );

            const data = response.data;

            return {
                reference: request.reference,
                transactionId: data.transactionId || data.data?.transactionId,
                status: 'PENDING', // AzamPay returns async
                provider: provider,
                message: data.message || 'Payment request sent to customer device'
            };
        } catch (error: any) {
            if (error.response) {
                const errorMsg = error.response.data?.message || error.response.statusText;
                throw new Error(`AzamPay payment failed: ${errorMsg}`);
            }
            throw new Error(`AzamPay request failed: ${error.message}`);
        }
    }

    async queryStatus(reference: string): Promise<StatusResponse> {
        const token = await this.getAccessToken();

        try {
            const response = await axios.get(
                `${this.baseUrl}/api/v1/partner/payment/${reference}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 10000
                }
            );

            const data = response.data.data || response.data;

            return {
                reference: reference,
                transactionId: data.transactionId,
                status: this.mapStatus(data.status),
                amount: parseFloat(data.amount || '0'),
                phone: data.accountNumber,
                provider: data.provider?.toLowerCase(),
                completedAt: data.createdAt || data.timestamp
            };
        } catch (error: any) {
            if (error.response?.status === 404) {
                throw new Error(`Transaction not found: ${reference}`);
            }
            throw new Error(`Status query failed: ${error.response?.data?.message || error.message}`);
        }
    }

    /**
     * Map AzamPay status to standard format
     */
    private mapStatus(status: string): 'PENDING' | 'SUCCESS' | 'FAILED' {
        if (!status) return 'PENDING';

        const normalized = status.toUpperCase();

        if (normalized === 'SUCCESS' || normalized === 'SUCCESSFUL' || normalized === 'COMPLETED') return 'SUCCESS';
        if (normalized === 'FAILED' || normalized === 'FAIL' || normalized === 'CANCELED') return 'FAILED';
        return 'PENDING';
    }

    /**
     * Detect MNO from phone prefix
     */
    private detectMNO(phone: string): string {
        const prefix = phone.substring(3, 5);
        const prefixMap: Record<string, string> = {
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

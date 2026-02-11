/**
 * Sandbox Adapter
 * Provides simulated payment responses for testing (no real money, no credentials needed)
 */

import { BaseAdapter } from './base.adapter';
import { PaymentRequest, PaymentResponse, StatusResponse } from '../types/credentials';
import axios from 'axios';

export class SandboxAdapter extends BaseAdapter {
    name = 'sandbox';
    private gatewayUrl: string;

    constructor(gatewayUrl: string = 'http://localhost:4000/api') {
        super({});
        this.gatewayUrl = gatewayUrl;
    }

    validateCredentials(): boolean {
        // Sandbox doesn't need credentials
        return true;
    }

    async requestPayment(request: PaymentRequest): Promise<PaymentResponse> {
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
            const response = await axios.post(
                `${this.gatewayUrl}/payment`,
                {
                    phone: this.normalizePhone(request.phone),
                    amount: request.amount,
                    reference: request.reference
                    // No provider needed - auto-detected by backend
                },
                {
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    timeout: 10000
                }
            );

            return response.data;
        } catch (error: any) {
            if (error.response) {
                throw new Error(`Payment failed: ${error.response.data.error || error.response.statusText}`);
            }
            throw new Error(`Payment failed: ${error.message}`);
        }
    }

    async queryStatus(reference: string): Promise<StatusResponse> {
        try {
            const response = await axios.get(`${this.gatewayUrl}/payment/${reference}`, {
                timeout: 5000
            });

            return response.data;
        } catch (error: any) {
            if (error.response?.status === 404) {
                throw new Error(`Transaction not found: ${reference}`);
            }
            throw new Error(`Query failed: ${error.message}`);
        }
    }
}

/**
 * Base Payment Adapter Interface
 * All payment providers (MNO and Gateways) must implement this interface
 */

import { PaymentRequest, PaymentResponse, StatusResponse } from '../types/credentials';

export interface PaymentAdapter {
    /**
     * Provider name (e.g., 'clickpesa', 'mpesa', 'sandbox')
     */
    name: string;

    /**
     * Validate that all required credentials are present
     */
    validateCredentials(): boolean;

    /**
     * Request a payment from the customer
     */
    requestPayment(request: PaymentRequest): Promise<PaymentResponse>;

    /**
     * Query the status of a transaction
     */
    queryStatus(reference: string): Promise<StatusResponse>;

    /**
     * Verify webhook signature (optional, for callbacks)
     */
    verifyWebhook?(payload: any, signature: string): boolean;
}

/**
 * Base adapter class with common functionality
 */
export abstract class BaseAdapter implements PaymentAdapter {
    abstract name: string;

    constructor(protected credentials: any) { }

    abstract validateCredentials(): boolean;
    abstract requestPayment(request: PaymentRequest): Promise<PaymentResponse>;
    abstract queryStatus(reference: string): Promise<StatusResponse>;

    /**
     * Helper: Format phone number to Tanzania standard (255XXXXXXXXX)
     */
    protected normalizePhone(phone: string): string {
        let normalized = phone.replace(/[\s\+\-]/g, '');

        if (normalized.startsWith('0')) {
            normalized = '255' + normalized.substring(1);
        } else if (!normalized.startsWith('255')) {
            normalized = '255' + normalized;
        }

        return normalized;
    }

    /**
     * Helper: Validate phone number format
     */
    protected isValidPhone(phone: string): boolean {
        const normalized = this.normalizePhone(phone);
        return /^255[67]\d{8}$/.test(normalized);
    }

    /**
     * Helper: Validate amount
     */
    protected isValidAmount(amount: number): boolean {
        return amount > 0 && Number.isFinite(amount);
    }
}

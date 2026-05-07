import { TzPayConfig, PaymentRequest, PaymentResponse, StatusResponse } from './types/credentials';
import { PaymentAdapter } from './adapters/base.adapter';
import { SandboxAdapter } from './adapters/sandbox.adapter';
import { ClickPesaAdapter } from './adapters/clickpesa.adapter';
import { SelcomAdapter } from './adapters/selcom.adapter';
import { AzamPayAdapter } from './adapters/azampay.adapter';
import axios from 'axios';
import { WebhookHandler } from './WebhookHandler';

/**
 * TzPay SDK - Tanzania Mobile Money Integration Library
 * 
 * Supports:
 * - Sandbox testing (zero configuration)
 * - Production with ClickPesa, Selcom, AzamPay (aggregators)
 * - Production with direct MNO integrations (M-Pesa, Tigo, Airtel, Halotel)
 */
export class TzPay {
    private adapter: PaymentAdapter;
    private config: TzPayConfig;

    constructor(config: TzPayConfig) {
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
    async requestPayment(request: PaymentRequest): Promise<PaymentResponse> {
        return this.adapter.requestPayment(request);
    }

    /**
     * Query the status of a transaction
     */
    async queryStatus(reference: string): Promise<StatusResponse> {
        return this.adapter.queryStatus(reference);
    }

    /**
     * Select the appropriate adapter based on configuration
     */
    private selectAdapter(): PaymentAdapter {
        // SANDBOX MODE: Use simulation
        if (this.config.environment === 'sandbox') {
            return new SandboxAdapter(this.config.gatewayUrl);
        }

        // PRODUCTION MODE: Select based on available credentials

        // Priority 1: Aggregator Gateways (easier for developers)
        if (this.config.gateway?.clickpesa) {
            return new ClickPesaAdapter(this.config.gateway.clickpesa, false);
        }

        if (this.config.gateway?.selcom) {
            return new SelcomAdapter(this.config.gateway.selcom, false);
        }

        if (this.config.gateway?.azampay) {
            return new AzamPayAdapter(this.config.gateway.azampay, false);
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
    getEnvironment(): 'sandbox' | 'production' {
        return this.config.environment;
    }

    /**
     * Get active adapter name
     */
    getAdapter(): string {
        return this.adapter.name;
    }

    /**
     * Verify a webhook signature from the UmojaPay Platform
     * @param payload - The body of the webhook request
     * @param signature - The X-Signature header
     */
    verifyWebhook(payload: any, signature: string): boolean {
        if (!this.config.apiSecret) return false;
        return WebhookHandler.verifySignature(this.config.apiSecret, payload, signature);
    }

    /**
     * Check transaction status directly from the UmojaPay Gateway
     * @param reference - Your internal order reference
     */
    async checkTransactionStatus(reference: string): Promise<any> {
        if (!this.config.apiSecret) throw new Error('App Secret is required for status queries');
        
        const baseUrl = this.config.gatewayUrl || 'http://127.0.0.1:4000';
        
        const response = await axios.get(`${baseUrl}/api/status/${reference}`, {
            headers: {
                'Authorization': `Bearer ${this.config.apiKey}`,
                'X-API-Secret': this.config.apiSecret
            }
        });
        
        return response.data;
    }
}

// Re-export types for convenience
export * from './types/credentials';

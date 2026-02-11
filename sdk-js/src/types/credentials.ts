/**
 * TzPay Credential Types
 * Defines all credential interfaces for production integrations
 */

// Direct MNO Credentials
export interface VodacomMPesaCredentials {
    consumerKey: string;
    consumerSecret: string;
    shortcode: string;
    passkey?: string; // For C2B
    initiatorName?: string;
    securityCredential?: string;
}

export interface TigoPesaCredentials {
    apiKey: string;
    apiSecret: string;
    brandId: string;
    accountNumber: string;
}

export interface AirtelMoneyCredentials {
    clientId: string;
    clientSecret: string;
    pin: string;
    merchantCode: string;
}

export interface HalotelMoneyCredentials {
    username: string;
    password: string;
    merchantId: string;
}

// Aggregator Gateway Credentials
export interface ClickPesaCredentials {
    apiKey: string;      // Your Client ID from ClickPesa dashboard
    apiSecret: string;   // Your API Key from ClickPesa dashboard
}

export interface SelcomCredentials {
    apiKey: string;
    apiSecret: string;
    vendorId: string;
}

export interface AzamPayCredentials {
    appName: string;
    clientId: string;
    clientSecret: string;
}

// Aggregated Configuration
export interface MNOCredentials {
    mpesa?: VodacomMPesaCredentials;
    tigopesa?: TigoPesaCredentials;
    airtel?: AirtelMoneyCredentials;
    halotel?: HalotelMoneyCredentials;
}

export interface GatewayCredentials {
    clickpesa?: ClickPesaCredentials;
    selcom?: SelcomCredentials;
    azampay?: AzamPayCredentials;
}

// Main SDK Configuration
export interface TzPayConfig {
    /**
     * Environment mode
     * - 'sandbox': Free testing with simulated responses (no credentials needed)
     * - 'production': Live transactions with real money (credentials required)
     */
    environment: 'sandbox' | 'production';

    /**
     * Direct MNO provider credentials (production only)
     * Use this when you have individual contracts with each telecom
     */
    mno?: MNOCredentials;

    /**
     * Aggregator gateway credentials (production only)
     * Use this for easier integration - one contract covers all telecoms
     */
    gateway?: GatewayCredentials;

    /**
     * Optional callback URL for webhook notifications
     */
    callbackUrl?: string;

    /**
     * Optional custom gateway URL (for testing)
     */
    gatewayUrl?: string;

    /**
     * Legacy support: Direct API key/secret (deprecated)
     */
    apiKey?: string;
    apiSecret?: string;
}

// Payment Request & Response Types
export interface PaymentRequest {
    phone: string;
    amount: number;
    reference: string;
    provider?: 'mpesa' | 'tigopesa' | 'airtel' | 'halotel'; // Optional in sandbox
    description?: string;
    metadata?: Record<string, any>;
}

export interface PaymentResponse {
    reference: string;
    transactionId: string;
    status: 'PENDING' | 'SUCCESS' | 'FAILED';
    provider?: string;
    message: string;
}

export interface StatusResponse {
    reference: string;
    transactionId: string;
    status: 'PENDING' | 'SUCCESS' | 'FAILED';
    amount?: number;
    phone?: string;
    provider?: string;
    completedAt?: string;
    customerName?: string | null;
}

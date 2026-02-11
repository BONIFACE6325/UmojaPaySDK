/**
 * Provider Detection Utility
 * Automatically detects the MNO based on Tanzanian phone number prefixes
 */

export interface ProviderDetectionResult {
    provider: string;
    confidence: 'high' | 'medium' | 'low';
}

// Tanzanian Phone Number Prefixes (2024)
// These are the 2-digit prefixes after the country code (255) or 0
const TZ_PREFIXES = {
    mpesa: ['74', '75', '76', '79'], // Vodacom M-Pesa (25574x, 25575x, 25576x, 25579x)
    tigopesa: ['71', '65', '67', '77'], // Tigo Pesa (25571x, 25565x, 25567x, 25577x)
    airtel: ['68', '69', '78'], // Airtel Money (25568x, 25569x, 25578x)
    halotel: ['62', '61'] // Halotel Money (25562x, 25561x)
};

/**
 * Detect provider from phone number
 * @param phone - Full phone number in 255xxx format or 0xxx format
 * @returns Provider name and confidence level
 */
export function detectProvider(phone: string): ProviderDetectionResult {
    // Normalize the phone number (remove spaces, +, etc.)
    const normalized = phone.replace(/[\s\+\-]/g, '');

    // Extract the 2-digit prefix after country code
    let prefix = '';

    if (normalized.startsWith('255')) {
        // Format: 255XXXXXXXXX -> extract digits 4-5 (index 3-4)
        prefix = normalized.substring(3, 5);
    } else if (normalized.startsWith('0')) {
        // Format: 0XXXXXXXXX -> extract digits 2-3 (index 1-2)  
        prefix = normalized.substring(1, 3);
    } else {
        // Assume it's already just the number without country code
        prefix = normalized.substring(0, 2);
    }

    console.log(`[Provider Detection] Extracted prefix: ${prefix} from phone: ${phone}`);

    // Check against known prefixes
    for (const [provider, prefixes] of Object.entries(TZ_PREFIXES)) {
        if (prefixes.includes(prefix)) {
            return {
                provider,
                confidence: 'high'
            };
        }
    }

    // Fallback: If no exact match, provide helpful error
    throw new Error(`Unable to detect provider for phone number with prefix ${prefix}. Supported prefixes: 74-76/79 (Vodacom), 71/65/67/77 (Tigo), 68/69/78 (Airtel), 61/62 (Halotel)`);
}

/**
 * Validate Tanzania phone number format
 * @param phone - Phone number to validate
 * @returns true if valid Tanzania format
 */
export function isValidTanzaniaPhone(phone: string): boolean {
    const normalized = phone.replace(/[\s\+\-]/g, '');

    // Check 255XXXXXXXXX (12 digits total) or 0XXXXXXXXX (10 digits)
    const regex255 = /^255[67]\d{8}$/;
    const regex0 = /^0[67]\d{8}$/;

    return regex255.test(normalized) || regex0.test(normalized);
}

/**
 * List all supported providers
 */
export function getSupportedProviders(): string[] {
    return Object.keys(TZ_PREFIXES);
}

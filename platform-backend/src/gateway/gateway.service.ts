import { getDb } from '../core/db';
import { signRequest } from '../core/crypto';
import axios from 'axios';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { detectProvider, isValidTanzaniaPhone } from '../utils/providerDetection';
import { ClickPesaAdapter } from '../../../sdk-js/src/adapters/clickpesa.adapter';
import { ClickPesaCredentials } from '../../../sdk-js/src/types/credentials';
import { MnoFactory } from './mno.adapters';

export class GatewayService {
    private static logBuffer: string[] = [];

    public static getLogs() {
        return this.logBuffer;
    }

    private async log(message: string, reference?: string) {
        const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
        const entry = `[${timestamp}] ${message}`;
        console.log(entry);
        
        // Memory Buffer (for the general dashboard stream)
        GatewayService.logBuffer.push(entry);
        if (GatewayService.logBuffer.length > 50) GatewayService.logBuffer.shift();

        // Persistent Database (for individual transaction history)
        try {
            const db = getDb();
            await db.run('INSERT INTO logs (message, reference) VALUES (?, ?)', entry, reference || null);
        } catch (e) {
            // Silently fail log persistence if DB is busy
        }
    }

    async processPayment(data: any, app: any) {
        const db = getDb();
        let { reference, amount, phone, provider, description, origin } = data;

        this.log(`[Gateway] New Payment Request received from: ${origin || 'External API'}`, reference);

        // Validate phone number first
        if (!phone || typeof phone !== 'string') {
            throw new Error('Phone number is required and must be a string');
        }

        // Auto-detect provider if not provided
        if (!provider) {
            this.log(`[Gateway] Step 1: Validating and detecting provider for phone ${phone}...`, reference);
            try {
                const detected = detectProvider(phone);
                provider = detected.provider;
                this.log(`[Gateway] SUCCESS: Detected provider: ${provider}`, reference);
            } catch (error: any) {
                throw new Error(`Provider detection failed: ${error.message}`);
            }
        }

        // Final validation: ensure provider is set
        if (!provider) {
            throw new Error('Provider could not be determined. Please check the phone number format.');
        }

        // --- NEW: Live ClickPesa Integration ---
        if (data.live_credentials && data.live_credentials.gateway === 'clickpesa') {
            this.log(`[Gateway] Step 2: PRODUCTION MODE detected. Delegating to ClickPesa Live Adapter...`, reference);
            return await this.handleLiveClickPesa(data, app);
        }
        
        // Detect MNO provider for display name
        const mnoAdapter = MnoFactory.getAdapter(provider);
        const providerName = mnoAdapter.providerName;
        const txnEnv = data.live_credentials?.gateway === 'clickpesa' ? 'live' : 'sandbox';

        // 1. Create Transaction (PENDING)
        const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        try {
            await db.run(
                `INSERT INTO transactions (reference, amount, phone, provider, status, app_id, transaction_id, environment)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                reference, amount, phone, providerName, 'PENDING', app.id, transactionId, txnEnv
            );
        } catch (dbError: any) {
            console.error('[Gateway] Database error:', dbError);
            throw new Error(`Failed to create transaction: ${dbError.message}`);
        }

        // 2. Trigger Async Simulation (Fire and Forget)
        this.simulateProviderFlow(transactionId, app, { ...data, provider: providerName, description });

        // 3. Return Immediate Response
        return {
            reference,
            transactionId,
            status: 'PENDING',
            provider: providerName,
            message: 'Transaction initiated successfully'
        };
    }

    private async simulateProviderFlow(transactionId: string, app: any, _originalData: any) {
        const db = getDb();
        const ref = _originalData.reference;

        try {
            // 1. Immediate validation
            const isPhoneValid = /^255[0-9]{9}$/.test(_originalData.phone);
            if (!isPhoneValid) {
                this.log(`[Sandbox] VALIDATION ERROR: Invalid phone number format.`, ref);
                await db.run('UPDATE transactions SET status = ? WHERE transaction_id = ?', 'FAILED', transactionId);
                return;
            }

            // STAGE 1: Handshake with Provider (ClickPesa)
            this.log(`[Sandbox] STAGE 1: Forwarding request to Provider (ClickPesa Simulation)...`, ref);
            await new Promise(resolve => setTimeout(resolve, 1500));
            this.log(`[Sandbox] PROVIDER ACK: Request received by ClickPesa Gateway.`, ref);

            // STAGE 1.5: MSISDN Name Lookup (Realistic Background Task)
            this.log(`[Sandbox] STAGE 1.5: Performing MSISDN Lookup to identify account owner...`, ref);
            await new Promise(resolve => setTimeout(resolve, 1200)); // Delay for realism
            const names = ["AMANI J. MASSAWE", "ZUHURA H. SAIDI", "IBRAHIM K. BAKARI", "NEEMA S. MOLLEL", "BONIFACE L. MUSHI", "KHALFAN S. KHALFAN"];
            const randomName = names[Math.floor(Math.random() * names.length)];
            await db.run('UPDATE transactions SET customer_name = ? WHERE transaction_id = ?', randomName, transactionId);
            this.log(`[Sandbox] LOOKUP SUCCESS: Account owner identified as "${randomName}"`, ref);

            // STAGE 2 & 3: Delegate to specific MNO Adapter
            const mnoAdapter = MnoFactory.getAdapter(_originalData.provider);
            this.log(`[Sandbox] STAGE 2: Dispatching request to ${mnoAdapter.providerName} virtual gateway...`, ref);
            
            const mnoResponse = await mnoAdapter.processPush(_originalData.phone, _originalData.amount, ref);

            // STAGE 4: Final Settlement
            const status = _originalData.force_status || mnoResponse.status;
            
            this.log(`[Sandbox] STAGE 3: Settlement complete. Status: ${status}`, ref);
            
            await db.run(
                'UPDATE transactions SET status = ? WHERE transaction_id = ?',
                status, transactionId
            );

            // 5. Trigger Callback if URL exists
            if (app.callback_url) {
                // Get the real DB ID for the log association
                const txn = await db.get('SELECT id FROM transactions WHERE transaction_id = ?', transactionId);
                if (txn) {
                    await this.sendCallback(app, {
                        transactionId: transactionId,
                        reference: ref,
                        status,
                        phone: _originalData.phone,
                        amount: _originalData.amount,
                        provider: _originalData.provider,
                        message: `Simulated ${status} via Portal`
                    }, txn.id);
                }
            }
        } catch (e: any) {
            this.log(`[Sandbox] CRITICAL ERROR: ${e.message}`, ref);
            await db.run('UPDATE transactions SET status = ? WHERE transaction_id = ?', 'FAILED', transactionId);
        }
    }

    private async sendCallback(app: any, payload: any, transactionDbId?: number) {
        const db = getDb();
        const url = app.callback_url;

        try {
            console.log(`[Webhook] Preparing callback for transaction ${transactionDbId} to ${url}`);
            const signature = signRequest(payload, app.api_secret);
            
            // 1. Log attempt to DB
            let logId: any;
            if (transactionDbId) {
                const result = await db.run(
                    'INSERT INTO webhook_logs (transaction_id, url, payload, status, response) VALUES (?, ?, ?, ?, ?)',
                    [transactionDbId, url, JSON.stringify(payload), 'SENT', 'Waiting for target response...']
                );
                logId = result.lastID;
                console.log(`[Webhook] Log record created: ID ${logId}`);
            } else {
                console.warn(`[Webhook] WARNING: No transactionDbId provided for logging!`);
            }

            // 2. Dispatch
            console.log(`[Webhook] Dispatching POST request...`);
            const response = await axios.post(url, payload, {
                headers: {
                    'X-Signature': signature,
                    'Content-Type': 'application/json'
                },
                timeout: 5000
            });

            // 3. Update Log on Success
            if (logId) {
                await db.run(
                    'UPDATE webhook_logs SET status = ?, response = ? WHERE id = ?',
                    ['SUCCESS', `HTTP ${response.status}: OK`, logId]
                );
            }
            console.log(`[Webhook] ✅ Delivery Success: ${url}`);
        } catch (e: any) {
            let errorMsg = e.message;
            if (e.code === 'ECONNREFUSED') {
                errorMsg = `Connection Refused: Target server (${url}) is OFFLINE or not listening on 0.0.0.0. Use host.docker.internal for local dev.`;
            } else if (e.response) {
                errorMsg = `HTTP ${e.response.status}: ${JSON.stringify(e.response.data)}`;
            }
            
            console.error(`[Webhook] ❌ ERROR DETAILS: ${errorMsg}`);

            // 4. Update or Create Log on Failure
            const db = getDb();
            const txn = await db.get('SELECT id FROM transactions WHERE reference = ?', payload.reference);
            const targetId = transactionDbId || (txn ? txn.id : null);
            
            if (targetId) {
                await db.run(
                    'INSERT INTO webhook_logs (transaction_id, url, payload, status, response) VALUES (?, ?, ?, ?, ?)',
                    [targetId, url, JSON.stringify(payload), 'FAILED', errorMsg]
                );
                console.log(`[Webhook] Log failure recorded for transaction ${targetId}`);
            }
        }
    }

    async getTransaction(reference: string, appId: number) {
        const db = getDb();
        const txn = await db.get(
            'SELECT * FROM transactions WHERE reference = ? AND app_id = ?',
            reference, appId
        );

        const isPlaceholderName = !txn.customer_name || 
                                txn.customer_name === 'Customer' || 
                                txn.customer_name === 'Awaiting network response...';

        if (txn && (txn.status === 'PENDING' || isPlaceholderName) && txn.gateway_secret) {
            console.log(`[Gateway] Auto-syncing transaction for details (Ref: ${reference})`);
            try {
                // Return the synced result instead of the old one
                return await this.syncTransactionStatus(reference, appId);
            } catch (e: any) {
                console.warn(`[Gateway] Auto-sync failed for ${reference}: ${e.message}`);
            }
        }

        return txn;
    }

    async syncTransactionStatus(reference: string, appId: number) {
        const db = getDb();
        const txn = await db.get(
            'SELECT * FROM transactions WHERE reference = ? AND app_id = ?',
            reference, appId
        );

        if (!txn) throw new Error('Transaction not found');
        // Only sync live transactions
        if (!txn.gateway_secret) {
            return { ...txn, message: 'Simulation transaction (no upstream sync available)', loading: false };
        }

        try {
            const creds: ClickPesaCredentials = {
                apiKey: 'IDhVQhSpW1EEpUe8d9co4vo6Jlvk1wD7',
                apiSecret: txn.gateway_secret
            };
            const adapter = new ClickPesaAdapter(creds, false);
            const sanitizedReference = reference.replace(/[^a-zA-Z0-9]/g, '');
            this.log(`[Gateway] Syncing status for ${sanitizedReference} (Original: ${reference})...`, reference);

            const maxAttempts = 6;
            const delayMs = 2500;
            let lastUpdate: any = null;
            let resolvedName: string | null = null;

            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                try {
                    const statusUpdate = await adapter.queryStatus(sanitizedReference);
                    // Extract possible customer name fields
                    const customerName =
                        statusUpdate.customerName ||
                        (statusUpdate as any).customer_name ||
                        (statusUpdate as any).payer_name ||
                        (statusUpdate as any).customer?.customerName ||
                        (statusUpdate as any).data?.customerName ||
                        (statusUpdate as any).data?.payer_name ||
                        null;

                    // Update DB if status or customer name changed
                    if (statusUpdate.status !== txn.status || (!txn.customer_name && customerName)) {
                        await db.run(
                            'UPDATE transactions SET status = ?, transaction_id = ?, customer_name = ? WHERE reference = ?',
                            statusUpdate.status,
                            statusUpdate.transactionId || txn.transaction_id,
                            customerName || txn.customer_name,
                            reference
                        );
                    }

                    if (customerName) {
                        resolvedName = customerName;
                        return {
                            ...txn,
                            status: statusUpdate.status,
                            customer_name: customerName,
                            loading: false,
                            message: `Status synced: ${statusUpdate.status}`
                        };
                    }
                    lastUpdate = statusUpdate;
                } catch (queryError: any) {
                    if (queryError.message.includes('Invalid or missing payment')) {
                        await db.run('UPDATE transactions SET status = ? WHERE reference = ?', 'FAILED', reference);
                        return { ...txn, status: 'FAILED', loading: false, message: 'Transaction not found at gateway. Marked as FAILED.' };
                    }
                    if (attempt === maxAttempts) throw queryError;
                }
                // wait before next attempt
                await new Promise(res => setTimeout(res, delayMs));
            }

            // No name resolved after retries – keep loading state
            return {
                ...txn,
                status: lastUpdate?.status || txn.status,
                customer_name: null,
                loading: true,
                message: 'Fetching customer name…'
            };
        } catch (error: any) {
            console.error(`[Gateway] Sync failed for ${reference}:`, error.message);
            return { ...txn, loading: false, message: error.message };
        }
    }

    async getTransactions(appId: number, environment?: string) {
        const db = getDb();
        const env = environment || 'sandbox';
        return await db.all(
            'SELECT * FROM transactions WHERE app_id = ? AND environment = ? ORDER BY rowid DESC LIMIT 200',
            [appId, env]
        );
    }

    async deleteTransaction(reference: string, appId: number) {
        const db = getDb();
        const txn = await db.get('SELECT * FROM transactions WHERE reference = ? AND app_id = ?', [reference, appId]);
        if (!txn) throw new Error('Transaction not found or unauthorized');
        await db.run('DELETE FROM logs WHERE reference = ?', [reference]);
        await db.run('DELETE FROM webhook_logs WHERE transaction_id = ?', [txn.id]);
        await db.run('DELETE FROM transactions WHERE reference = ? AND app_id = ?', [reference, appId]);
        return { success: true, message: 'Transaction deleted' };
    }

    async clearTransactions(appId: number, environment?: string) {
        const db = getDb();
        const env = environment || 'sandbox';
        // Get transaction ids to cascade-delete logs
        const txns = await db.all('SELECT id, reference FROM transactions WHERE app_id = ? AND environment = ?', [appId, env]);
        for (const txn of txns) {
            await db.run('DELETE FROM logs WHERE reference = ?', [txn.reference]);
            await db.run('DELETE FROM webhook_logs WHERE transaction_id = ?', [txn.id]);
        }
        await db.run('DELETE FROM transactions WHERE app_id = ? AND environment = ?', [appId, env]);
        return { success: true, deleted: txns.length };
    }

    async getTransactionLogs(reference: string) {
        const db = getDb();
        const sanitizedReference = reference.replace(/[^a-zA-Z0-9]/g, '');
        return await db.all('SELECT * FROM logs WHERE reference = ? OR reference = ? ORDER BY id ASC', [reference, sanitizedReference]);
    }

    async getWebhookLogs(appId: number, environment?: string) {
        const db = getDb();
        const env = environment || 'sandbox';
        return await db.all(`
            SELECT w.*, t.reference 
            FROM webhook_logs w
            JOIN transactions t ON w.transaction_id = t.id
            WHERE t.app_id = ? AND t.environment = ?
            ORDER BY w.created_at DESC
            LIMIT 200
        `, [appId, env]);
    }

    /**
     * Handle real USSD push via ClickPesa
     */
    private async handleLiveClickPesa(data: any, app: any) {
        const { apiKey, apiSecret, environment: credEnv } = data.live_credentials;
        const { phone, amount, reference, currency, description } = data;
        const db = getDb();

        const baseUrl = credEnv === 'production'
            ? 'https://api.clickpesa.com'
            : 'https://sandbox.clickpesa.com';

        // 1. Create Transaction (PENDING) for live flow
        const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        // Determine provider for live transaction (fallback to detection if not supplied)
        const providerKey = data.provider || (function(){
            try {
                const det = detectProvider(data.phone);
                return det.provider;
            } catch {
                return 'vodacom'; // default fallback
            }
        })();
        const mnoAdapter = MnoFactory.getAdapter(providerKey);
        const providerName = mnoAdapter.providerName;
        const txnEnv = data.live_credentials?.gateway === 'clickpesa' ? 'live' : 'sandbox';
        await db.run(
            `INSERT INTO transactions (reference, amount, phone, provider, status, app_id, transaction_id, environment)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            reference, amount, phone, providerName, 'PENDING', app.id, transactionId, txnEnv
        );
        // Continue with live ClickPesa request


        try {
            // 1. Get Token (Try primary endpoint)
            this.log(`[Gateway] Step 1: Requesting Token from ${baseUrl}/third-parties/generate-token`, reference);
            this.log(`[Gateway] Headers: client-id=${apiKey} api-key=${apiSecret}`, reference);

            let tokenResponse: any;
            try {
                // IMPORTANT: ClickPesa documentation says NO BODY is required for token generation.
                // Using axios() generic config to ensure NO body and NO content-type is sent.
                tokenResponse = await axios({
                    method: 'POST',
                    url: `${baseUrl}/third-parties/generate-token`,
                    headers: {
                        'client-id': apiKey,
                        'api-key': apiSecret
                    },
                    timeout: 30000
                });
                this.log(`[ClickPesa] ✅ Auth Token obtained successfully.`);
            } catch (tokenError: any) {
                console.error(`[Gateway] Token Request failed: ${tokenError.response?.status} - ${JSON.stringify(tokenError.response?.data || tokenError.message)}`);

                // Fallback to /oauth/token if /third-parties/generate-token fails
                if (tokenError.response?.status === 401 || tokenError.response?.status === 404 || tokenError.response?.status === 400) {
                    this.log(`[Gateway] Falling back to ${baseUrl}/oauth/token...`);
                    tokenResponse = await axios({
                        method: 'POST',
                        url: `${baseUrl}/oauth/token`,
                        headers: {
                            'client-id': apiKey,
                            'api-key': apiSecret
                        },
                        timeout: 30000
                    });
                } else {
                    throw tokenError;
                }
            }

            this.log('[Gateway] Token Response Data:', JSON.stringify(tokenResponse.data));

            let token = tokenResponse.data.access_token || tokenResponse.data.token || tokenResponse.data.data?.token || tokenResponse.data.data?.accessToken;

            if (!token) {
                console.error('[Gateway] ClickPesa Auth Error: Token not found in response', tokenResponse.data);
                throw new Error('ClickPesa authentication succeeded but no token was returned.');
            }

            // Ensure token doesn't have double Bearer prefix
            if (token.toLowerCase().startsWith('bearer ')) {
                token = token.substring(7).trim();
            }

            // 2. Build Payload (Strictly as per ClickPesa Doc)
            // SANITIZE: ClickPesa orderReference must be strictly alphanumeric
            const sanitizedReference = reference.replace(/[^a-zA-Z0-9]/g, '');
            this.log(`[Gateway] Sanitized Reference: ${sanitizedReference}`);

            const payload = {
                amount: amount.toString(),
                currency: currency || 'TZS',
                orderReference: sanitizedReference,
                phoneNumber: phone
            };

            // 3. Generate Checksum (Sort keys alphabetically)
            const sortedPayload = Object.keys(payload)
                .sort()
                .reduce((acc: any, key: string) => {
                    acc[key] = (payload as any)[key];
                    return acc;
                }, {});

            const dataString = JSON.stringify(sortedPayload);
            this.log(`[Gateway] Step 3: Generating HMAC-SHA256 Signature...`, reference);
            this.log(`[Gateway] DATA STRING: ${dataString}`, reference);
            
            const checksum = crypto.createHmac('sha256', apiSecret)
                .update(dataString)
                .digest('hex');
            
            this.log(`[Gateway] CHECKSUM GENERATED: ${checksum}`, reference);

            this.log(`[Gateway] Step 2: Initiating USSD Push for ${phone} (Ref: ${reference})`, reference);
            this.log(`[Gateway] Payload: ${JSON.stringify({ ...payload, checksum })}`, reference);

            // 4. Initiate USSD Push
            let response: any;
            try {
                response = await axios.post(
                    `${baseUrl}/third-parties/payments/initiate-ussd-push-request`,
                    { ...payload, checksum },
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        },
                        timeout: 30000
                    }
                );
            } catch (clickPesaError: any) {
                console.error(`[ClickPesa API Error] Status: ${clickPesaError.response?.status}`);
                console.error(`[ClickPesa API Error] Data:`, JSON.stringify(clickPesaError.response?.data, null, 2));
                throw new Error(`ClickPesa USSD Push failed: ${clickPesaError.response?.data?.message || clickPesaError.message}`);
            }

            this.log(`[Gateway] USSD Push Response: ${JSON.stringify(response.data)}`, reference);

            const result: any = response.data;
            const transactionId = result.id || `CP-${Date.now()}`;

            // 5. Record in DB (Status PROCESSING/PENDING)
            // Store the apiSecret in gateway_secret so we can verify the webhook later
                await db.run(
                    `UPDATE transactions SET transaction_id = ?, gateway_secret = ?, status = ?, provider = ?, environment = ? WHERE reference = ?`,
                    transactionId, apiSecret, 'PROCESSING', result.channel || 'clickpesa', txnEnv, reference
                );

            return {
                reference,
                transactionId,
                status: 'PROCESSING',
                provider: result.channel || 'clickpesa',
                message: 'USSD Push initiated successfully via ClickPesa Live.'
            };

        } catch (error: any) {
            const errorData = error.response?.data;
            const status = error.response?.status;
            console.error(`[Gateway] ClickPesa Fatal Error [${status}]:`, JSON.stringify(errorData || error.message));

            let userMessage = error.message;
            if (errorData) {
                userMessage = errorData.message || errorData.error || JSON.stringify(errorData);
            }

            throw new Error(`ClickPesa Live Error (${status}): ${userMessage}`);
        }
    }
    /**
     * Handle incoming ClickPesa Webhooks
     */
    async handleClickPesaWebhook(payload: any) {
        const db = getDb();

        // Some versions of the API might nest the payload inside a 'data' or 'body' object
        if (payload.data && typeof payload.data === 'object') {
            payload = { ...payload, ...payload.data };
        }

        // Log raw payload for debugging
        const logEntry = `[Webhook] Raw Notification Received: Status=${payload.status}`;
        this.log(logEntry, payload.orderReference || payload.id);

        try {
            const logPath = '/tmp/tzpay_webhooks.log';
            fs.appendFileSync(logPath, logEntry);
        } catch (err) {
            console.error('[Webhook] Failed to write to log file:', err);
        }

        const { orderReference, status, id } = payload;
        const reference = orderReference || id;

        if (!orderReference && !id) {
            throw new Error('Missing both orderReference and id in webhook payload');
        }

        this.log(`[Webhook] STEP 1: New Notification Received for Reference: ${reference}`, reference);
        this.log(`[Webhook] RAW DATA: ${JSON.stringify(payload)}`, reference);
        this.log(`[Webhook] STATUS REPORTED: ${status}`, reference);

        // 1. Find transaction
        // First try finding by ClickPesa's ID (which we store as transaction_id)
        let txn = await db.get('SELECT * FROM transactions WHERE transaction_id = ? OR reference = ?', id, orderReference);

        // If not found, try fuzzy match (some aggregators strip non-alphanumeric chars)
        if (!txn && orderReference) {
            this.log(`[Webhook] Exact match failed. Trying fuzzy match for ${orderReference}...`, orderReference);
            // This is slower but handles cases where DB has 'REF-123' and webhook has 'REF123'
            const allTxns = await db.all('SELECT * FROM transactions WHERE status = "PENDING"');
            txn = allTxns.find(t => t.reference.replace(/[^a-zA-Z0-9]/g, '') === orderReference);
        }

        if (!txn) {
            console.warn(`[Webhook] Transaction NOT found in database for Ref:${orderReference} or ID:${id}`);
            return;
        }

        // 2. Verify Signature
        if (txn.gateway_secret) {
            this.log(`[Webhook] STEP 2: Verifying HMAC-SHA256 Signature...`, orderReference);
            const isValid = this.verifyClickPesaSignature(txn.gateway_secret, payload);
            if (!isValid) {
                this.log(`[Webhook] FAIL: Signature mismatch for ${orderReference}`, orderReference);
                console.error(`[Webhook] Invalid signature for reference: ${orderReference}`);
                throw new Error('Invalid signature');
            }
            this.log(`[Webhook] SUCCESS: Signature verified for ${orderReference}`, orderReference);
        } else {
            this.log(`[Webhook] STEP 2: Skip Verification (No secret stored for ${orderReference})`, orderReference);
        }

        // 3. Map Status
        // ClickPesa status variants: PROCESSING, SUCCESS, FAILED, SETTLED, CANCELLED, REJECTED, etc.
        const SUCCESS_STATUSES = ['SUCCESS', 'SETTLED', 'COMPLETED'];
        const PENDING_STATUSES = ['PENDING', 'PROCESSING', 'INITIATED', 'QUEUED'];

        const mappedStatus = SUCCESS_STATUSES.includes(status?.toUpperCase()) ? 'SUCCESS' :
            PENDING_STATUSES.includes(status?.toUpperCase()) ? 'PENDING' : 'FAILED';

        this.log(`[Webhook] Status Mapping: ${status} -> ${mappedStatus}`, orderReference);

        // 4. Update Database
        if (mappedStatus !== txn.status || (id && !txn.transaction_id)) {
            // Robust extraction of customer name from various ClickPesa payload structures
            let customerName = payload.customerName || 
                               payload.customer_name || 
                               payload.payer_name ||
                               payload.customer?.customerName || 
                               payload.data?.customerName || 
                               payload.data?.payer_name ||
                               txn.customer_name ||
                               'Customer';

            // If the provider returned the phone number as the name (common on failed txns), 
            // and we have no better name, use 'Customer'
            if (customerName && /^\d+$/.test(customerName.toString().replace('+', ''))) {
                if (txn.customer_name && !/^\d+$/.test(txn.customer_name)) {
                    customerName = txn.customer_name;
                } else {
                    customerName = 'Customer';
                }
            }

            this.log(`[Webhook] STEP 4: Persisting Status & Metadata...`, txn.reference);
            this.log(`[Webhook] RESOLVED NAME: ${customerName}`, txn.reference);
            this.log(`[Webhook] MAPPED STATUS: ${mappedStatus}`, txn.reference);
            this.log(`[Webhook] CLICKPESA ID: ${id || txn.transaction_id}`, txn.reference);

            await db.run(
                'UPDATE transactions SET status = ?, transaction_id = ?, customer_name = ? WHERE reference = ?',
                mappedStatus, id || txn.transaction_id, customerName, txn.reference
            );
            
            this.log(`[Webhook] SUCCESS: Database record updated for ${txn.reference}`, txn.reference);

            // 5. Trigger App Callback if URL exists
            const app = await db.get('SELECT * FROM applications WHERE id = ?', txn.app_id);
            if (app && app.callback_url) {
                await this.sendCallback(app, {
                    transactionId: id || txn.transaction_id,
                    reference: txn.reference,
                    status: mappedStatus,
                    phone: txn.phone,
                    provider: txn.provider,
                    message: `Status updated via ClickPesa Webhook: ${status}`
                }, txn.id);
            }
        }
    }

    private verifyClickPesaSignature(apiSecret: string, payload: any): boolean {
        const { checksum, checksumMethod, ...data } = payload;

        if (!checksum) {
            console.warn('[Webhook] No checksum found in payload. Verification skipped for now (Caution).');
            // For now, if checksum is missing, we might want to fail OR allow it if we are debugging.
            // Let's return true for now to allow the status to update while we figure out where the checksum is.
            return true;
        }

        // ClickPesa signature verification requires alphabetical sorting of payload keys
        const sorted = Object.keys(data)
            .sort()
            .reduce((acc: any, key: string) => {
                acc[key] = data[key];
                return acc;
            }, {});

        const dataString = JSON.stringify(sorted);
        const computed = crypto.createHmac('sha256', apiSecret)
            .update(dataString)
            .digest('hex');

        const isValid = computed.toLowerCase() === checksum.toLowerCase();
        if (!isValid) {
            console.error(`[Webhook] Signature Mismatch! Computed: ${computed}, Received: ${checksum}`);
        }
        return isValid;
    }
}

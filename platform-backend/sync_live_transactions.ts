import { getDb } from './src/core/db';
import { ClickPesaAdapter } from '../sdk-js/src/adapters/clickpesa.adapter';
import { ClickPesaCredentials } from '../sdk-js/src/types/credentials';

async function syncPendingTransactions() {
    console.log('--- STARTING TRANSACTION SYNC ---');
    const db = await getDb();

    // 1. Fetch all transactions that have a gateway_secret (Live transactions)
    // We want to check even completed ones to backfill customer names
    const pendingTxns = await db.all(
        'SELECT * FROM transactions WHERE gateway_secret IS NOT NULL'
    );

    console.log(`Found ${pendingTxns.length} pending live transactions to check.`);

    for (const txn of pendingTxns) {
        console.log(`Checking status for: ${txn.reference}...`);

        try {
            // We need to re-create the adapter for each transaction because they might belong to different apps 
            // (though in this demo they usually have the same secret).
            const creds: ClickPesaCredentials = {
                apiKey: 'IDhVQhSpW1EEpUe8d9co4vo6Jlvk1wD7', // Hardcoded demo Client ID or we can extract from txn/app
                apiSecret: txn.gateway_secret
            };

            const adapter = new ClickPesaAdapter(creds, false); // production

            // We'll peek into the adapter's axios request if we could, but let's just 
            // use the statusUpdate and also log the raw status by extending the adapter or checking its response.
            // Since I can't easily change the adapter's return type without a big refactor,
            // I'll just add a temporary console.log in the adapter itself.
            const statusUpdate = await adapter.queryStatus(txn.reference);

            if (statusUpdate.status !== txn.status || (!txn.customer_name && statusUpdate.customerName)) {
                console.log(`Updating ${txn.reference}: Status(${txn.status}->${statusUpdate.status}), Customer(${statusUpdate.customerName})`);
                await db.run(
                    'UPDATE transactions SET status = ?, transaction_id = ?, customer_name = ? WHERE reference = ?',
                    statusUpdate.status,
                    statusUpdate.transactionId || txn.transaction_id,
                    statusUpdate.customerName,
                    txn.reference
                );
            } else {
                console.log(`${txn.reference} is still ${txn.status}.`);
            }
        } catch (err: any) {
            console.error(`Failed to sync ${txn.reference}:`, err.message);
            // If it's old (more than 3 days), we might want to mark it as FAILED if ClickPesa doesn't know it
            if (err.message.includes('not found')) {
                const age = Date.now() - new Date(txn.created_at).getTime();
                if (age > 24 * 60 * 60 * 1000) { // 24 hours
                    console.log(`Marking dead transaction ${txn.reference} as FAILED due to age.`);
                    await db.run('UPDATE transactions SET status = "FAILED" WHERE reference = ?', txn.reference);
                }
            }
        }
    }

    console.log('--- SYNC COMPLETE ---');
}

// Check if we can run this (Wait for DB init)
import { initDb } from './src/core/db';
initDb().then(() => {
    syncPendingTransactions().then(() => process.exit(0));
});

import { TzPay } from '../src';

const tzpay = new TzPay({
    environment: 'mock',
    mockServerUrl: 'http://localhost:3000'
});

async function run() {
    console.log('--- Starting Payment Test ---');
    try {
        const response = await tzpay.requestPayment({
            amount: 10000,
            phone: '255712345678',
            reference: 'TEST-' + Date.now(),
        });
        console.log('Payment Request Success:', response);

        // Query status immediately
        const status = await tzpay.queryStatus(response.reference);
        console.log('Initial Status:', status);

    } catch (error: any) {
        console.error('Payment Test Failed:', error.message);
    }
}

run();

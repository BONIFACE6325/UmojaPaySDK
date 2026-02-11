/**
 * TzPay SDK - Sandbox Test
 * Run this to verify the SDK works with the sandbox backend
 */

const { TzPay } = require('./dist/TzPay');

async function testSandbox() {
    console.log('🧪 Testing TzPay SDK in Sandbox Mode\n');

    // Initialize SDK
    const tzpay = new TzPay({
        environment: 'sandbox',
        gatewayUrl: 'http://localhost:4000/api' // Your backend
    });

    console.log(`✅ SDK initialized`);
    console.log(`📡 Environment: ${tzpay.getEnvironment()}`);
    console.log(`🔌 Adapter: ${tzpay.getAdapter()}\n`);

    // Test 1: Vodacom M-Pesa
    console.log('Test 1: Vodacom M-Pesa (255754...)');
    try {
        const result1 = await tzpay.requestPayment({
            phone: '255754123456',
            amount: 5000,
            reference: 'TEST_VODACOM_001'
        });
        console.log('✅ Success:', result1);
    } catch (error) {
        console.error('❌ Error:', error.message);
    }

    console.log('\n---\n');

    // Test 2: Tigo Pesa
    console.log('Test 2: Tigo Pesa (255712...)');
    try {
        const result2 = await tzpay.requestPayment({
            phone: '255712345678',
            amount: 10000,
            reference: 'TEST_TIGO_002'
        });
        console.log('✅ Success:', result2);
    } catch (error) {
        console.error('❌ Error:', error.message);
    }

    console.log('\n---\n');

    // Test 3: Query Status
    console.log('Test 3: Query Transaction Status');
    try {
        await new Promise(resolve => setTimeout(resolve, 3000)); // Wait 3 seconds
        const status = await tzpay.queryStatus('TEST_VODACOM_001');
        console.log('✅ Status:', status);
    } catch (error) {
        console.error('❌ Error:', error.message);
    }

    console.log('\n🎉 Sandbox tests complete!');
}

// Run tests
testSandbox().catch(console.error);

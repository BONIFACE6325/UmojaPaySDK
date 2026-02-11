const axios = require('axios');

async function testWebhook() {
    const payload = {
        orderReference: "TXZ1739097725519", // From current DB
        status: "FAILED",
        id: "CP-MOCK-123",
        amount: 5000,
        currency: "TZS"
        // Note: Skipping checksum for local test if we can bypass it or mock it
    };

    try {
        const response = await axios.post('http://localhost:4000/api/webhooks/clickpesa', payload);
        console.log('Response:', response.status, response.data);
    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

testWebhook();

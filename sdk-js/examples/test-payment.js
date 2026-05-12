const { UmojaPay } = require('../src/TzPay'); // Adjust path as needed

const umoja = new UmojaPay({
  apiKey: 'YOUR_API_KEY',
  apiSecret: 'YOUR_API_SECRET',
  environment: 'sandbox'
});

async function testPayment() {
  console.log("--- Starting UmojaPay Payment Test (Node.js) ---");
  
  try {
    const result = await umoja.requestPayment({
      phone: "255754123456",
      amount: 5000,
      reference: "JS-TEST-001"
    });

    console.log("Response:", result);
  } catch (error) {
    console.error("Payment Failed:", error.message);
  }
}

testPayment();

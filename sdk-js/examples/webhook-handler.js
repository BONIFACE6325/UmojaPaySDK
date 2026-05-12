const express = require('express');
const { UmojaPay } = require('../src/TzPay');

const app = express();
app.use(express.json());

const umoja = new UmojaPay({
  apiKey: 'YOUR_API_KEY',
  apiSecret: 'YOUR_API_SECRET'
});

app.post('/webhook/umojapay', (req, res) => {
  const payload = req.body;
  const signature = req.headers['x-signature'];

  // Verify the webhook signature
  if (umoja.verifyWebhook(payload, signature)) {
    console.log(`Transaction Update: ${payload.reference} -> ${payload.status}`);
    
    // Acknowledge receipt
    res.status(200).json({ status: 'received' });
  } else {
    console.error("Invalid signature received!");
    res.status(401).json({ status: 'unauthorized' });
  }
});

app.listen(3000, () => console.log('Webhook server running on port 3000'));

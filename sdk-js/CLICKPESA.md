# ClickPesa Integration Guide

## Getting Started with ClickPesa

### 1. Get Your Credentials

1. Log in to [ClickPesa Dashboard](https://dashboard.clickpesa.com)
2. Navigate to **General Settings** → **Developers**
3. Select your application
4. Click **Manage API Keys** → **Add API Key**
5. Copy and securely store:
   - **Client ID** (always visible)
   - **API Key** (shown only once!)

### 2. Configure TzPay SDK

```javascript
const { TzPay } = require('tzpay');

// For Testing (Sandbox)
const tzpay = new TzPay({
  environment: 'production', // Use sandbox.clickpesa.com
  gateway: {
    clickpesa: {
      apiKey: 'your_client_id_here',
      apiSecret: 'your_api_key_here'
    }
  }
});

// For Production
const tzpay = new TzPay({
  environment: 'production',
  gateway: {
    clickpesa: {
      apiKey: process.env.CLICKPESA_CLIENT_ID,
      apiSecret: process.env.CLICKPESA_API_KEY
    }
  }
});
```

### 3. Make a Payment

```javascript
const result = await tzpay.requestPayment({
  phone: '255754123456',
  amount: 5000,
  reference: 'ORDER_001'
});

console.log(result);
// {
//   reference: 'ORDER_001',
//   transactionId: 'CP_TXN_123456',
//   status: 'PENDING',
//   provider: 'mpesa',
//   message: 'USSD push sent to customer...'
// }
```

### 4. Check Payment Status

```javascript
// Wait a few seconds for customer to approve
await new Promise(resolve => setTimeout(resolve, 10000));

const status = await tzpay.queryStatus('ORDER_001');
console.log(status);
// {
//   reference: 'ORDER_001',
//   status: 'SUCCESS',
//   amount: 5000,
//   provider: 'mpesa'
// }
```

## How It Works

1. **Authentication**: SDK automatically gets JWT token using your credentials
2. **USSD Push**: Customer receives payment prompt on their phone
3. **Authorization**: Customer enters PIN to approve
4. **Webhook**: ClickPesa sends callback to your server (optional)
5. **Status**: Query status or wait for webhook

## Supported Channels

ClickPesa supports all Tanzania MNOs:
- ✅ M-Pesa (Vodacom)
- ✅ Tigo Pesa
- ✅ Airtel Money
- ✅ Halotel Money

The SDK automatically detects which network based on the phone number!

## Environment Variables

```bash
# .env file
CLICKPESA_CLIENT_ID=your_client_id
CLICKPESA_API_KEY=your_api_key_shown_once
```

## Error Handling

```javascript
try {
  const result = await tzpay.requestPayment({
    phone: '255754123456',
    amount: 5000,
    reference: 'ORDER_001'
  });
} catch (error) {
  console.error('Payment failed:', error.message);
  // Handle: invalid credentials, insufficient balance, etc.
}
```

## Production Checklist

- [ ] Get production credentials from ClickPesa
- [ ] Store credentials in environment variables (never in code!)
- [ ] Set `environment: 'production'`
- [ ] Test with small amounts first
- [ ] Set up webhook endpoint for real-time notifications
- [ ] Implement proper error handling

## API Reference

Official ClickPesa Docs: https://docs.clickpesa.com

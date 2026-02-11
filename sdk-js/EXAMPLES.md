# TzPay SDK - Usage Examples

## Sandbox Mode (Testing - Zero Configuration)

```javascript
const { TzPay } = require('tzpay');

// Just specify sandbox - no credentials needed!
const tzpay = new TzPay({
  environment: 'sandbox'
});

// Make a payment - provider auto-detected
const result = await tzpay.requestPayment({
  phone: '255754123456', // Vodacom number
  amount: 5000,
  reference: 'ORDER_001'
});

console.log(result);
// {
//   reference: 'ORDER_001',
//   transactionId: 'TXN-1234567',
//   status: 'PENDING',
//   provider: 'mpesa',
//   message: 'Transaction initiated successfully'
// }
```

## Production Mode - Option 1: ClickPesa (Recommended)

```javascript
const { TzPay } = require('tzpay');

// One gateway = all MNOs covered
const tzpay = new TzPay({
  environment: 'production',
  gateway: {
    clickpesa: {
      apiKey: process.env.CLICKPESA_API_KEY,
      apiSecret: process.env.CLICKPESA_SECRET
    }
  }
});

// Same code as sandbox!
const result = await tzpay.requestPayment({
  phone: '255754123456',
  amount: 5000,
  reference: 'ORDER_001'
});
```

## Production Mode - Option 2: Direct MNO (Advanced)

```javascript
const tzpay = new TzPay({
  environment: 'production',
  mno: {
    mpesa: {
      consumerKey: process.env.VODACOM_CONSUMER_KEY,
      consumerSecret: process.env.VODACOM_CONSUMER_SECRET,
      shortcode: process.env.VODACOM_SHORTCODE
    },
    tigopesa: {
      apiKey: process.env.TIGO_API_KEY,
      apiSecret: process.env.TIGO_SECRET,
      brandId: process.env.TIGO_BRAND_ID
    }
    // ... other providers
  }
});
```

## Environment Variable Template (.env)

```bash
# Sandbox (no variables needed)

# Production - ClickPesa
CLICKPESA_API_KEY=your_api_key_here
CLICKPESA_SECRET=your_secret_here

# Production - Direct MNO (if not using gateway)
VODACOM_CONSUMER_KEY=your_key
VODACOM_CONSUMER_SECRET=your_secret
VODACOM_SHORTCODE=123456

TIGO_API_KEY=your_key
TIGO_SECRET=your_secret
TIGO_BRAND_ID=your_brand
```

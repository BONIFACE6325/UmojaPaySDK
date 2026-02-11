# TzPay - Tanzania Mobile Money SDK

**The easiest way to integrate mobile money payments in Tanzania**

## Features

✅ **Sandbox testing** with zero configuration  
✅ **Auto-detect provider** from phone number  
✅ **Production-ready** with ClickPesa, Selcom, AzamPay  
✅ **Direct MNO support** (M-Pesa, Tigo, Airtel, Halotel)  
✅ **TypeScript** first-class support  
✅ **Zero code changes** when moving to production  

---

## Quick Start

### Installation

```bash
npm install tzpay
```

### Sandbox (Testing - Free)

```javascript
const { TzPay } = require('tzpay');

const tzpay = new TzPay({ environment: 'sandbox' });

const result = await tzpay.requestPayment({
  phone: '255754123456',
  amount: 5000,
  reference: 'ORDER_001'
});

console.log(result);
```

That's it! No credentials, no configuration - just pure testing.

---

## Production

### Option 1: ClickPesa (Recommended - Easiest)

```javascript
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
await tzpay.requestPayment({
  phone: '255754123456',
  amount: 5000,
  reference: 'ORDER_001'
});
```

### Option 2: Direct MNO (Advanced)

```javascript
const tzpay = new TzPay({
  environment: 'production',
  mno: {
    mpesa: {
      consumerKey: process.env.VODACOM_KEY,
      consumerSecret: process.env.VODACOM_SECRET,
      shortcode: '123456'
    }
  }
});
```

---

## API Reference

### `new TzPay(config)`

**Sandbox:**
```typescript
{
  environment: 'sandbox'
}
```

**Production (Gateway):**
```typescript
{
  environment: 'production',
  gateway: {
    clickpesa?: { apiKey: string; apiSecret: string },
    selcom?: { apiKey: string; apiSecret: string; vendorId: string },
    azampay?: { appName: string; clientId: string; clientSecret: string }
  }
}
```

### `requestPayment(request)`

```typescript
{
  phone: string;        // 255XXXXXXXXX or 0XXXXXXXXX
  amount: number;       // Amount in TZS
  reference: string;    // Your unique reference
  provider?: string;    // Optional (auto-detected in sandbox)
}
```

Returns:
```typescript
{
  reference: string;
  transactionId: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  provider?: string;
  message: string;
}
```

### `queryStatus(reference)`

Check transaction status:

```javascript
const status = await tzpay.queryStatus('ORDER_001');
console.log(status);
```

---

## Environment Variables

Create a `.env` file:

```bash
# Sandbox (nothing needed!)

# Production - ClickPesa
CLICKPESA_API_KEY=your_key_here
CLICKPESA_SECRET=your_secret_here
```

---

## Supported Providers

### Aggregator Gateways (All MNOs)
- ✅ **ClickPesa** - Fast setup, great docs
- ✅ **Selcom Pay** - Enterprise-grade, utility bills
- ✅ **AzamPay** - Developer-friendly, modern API

### Direct MNO
- 🚧 Vodacom M-Pesa (Coming soon)
- 🚧 Tigo Pesa (Coming soon)
- 🚧 Airtel Money (Coming soon)
- 🚧 Halotel Money (Coming soon)

**All gateways support:** M-Pesa • Tigo Pesa • Airtel Money • Halotel Money

---

## TypeScript

Full TypeScript support out of the box:

```typescript
import { TzPay, PaymentRequest } from 'tzpay';

const tzpay = new TzPay({ environment: 'sandbox' });

const request: PaymentRequest = {
  phone: '255754123456',
  amount: 5000,
  reference: 'ORDER_001'
};

await tzpay.requestPayment(request);
```

---

## License

MIT

## Support

Documentation: https://tzpay.dev  
Email: support@tzpay.dev

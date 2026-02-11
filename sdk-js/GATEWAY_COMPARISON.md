# Gateway Comparison Guide

## TzPay Supported Payment Gateways

All three gateways provide access to all Tanzanian mobile money operators through a single integration.

---

## ClickPesa

**Best For:** Startups and small businesses  
**Setup Time:** 10-15 minutes  
**Documentation:** Excellent  

### Pros
✅ Fastest onboarding process  
✅ Clear, well-documented API  
✅ Instant sandbox access  
✅ Great developer support  

### Cons
❌ Limited to East Africa  

### Credentials Needed
- Client ID
- API Key

### Example
```javascript
const tzpay = new TzPay({
  environment: 'production',
  gateway: {
    clickpesa: {
      apiKey: 'your_client_id',
      apiSecret: 'your_api_key'
    }
  }
});
```

---

## Selcom Pay

**Best For:** Medium to large businesses  
**Setup Time:** 15-20 minutes  
**Documentation:** Good  

### Pros
✅ Established player in Tanzania  
✅ Wide range of payment services  
✅ Enterprise-grade reliability  
✅ Utility bill payments support  

### Cons
❌ Requires vendor account setup  
❌ More complex authentication  

### Credentials Needed
- API Key
- API Secret
- Vendor ID

### Example
```javascript
const tzpay = new TzPay({
  environment: 'production',
  gateway: {
    selcom: {
      apiKey: 'your_api_key',
      apiSecret: 'your_secret',
      vendorId: 'your_vendor_id'
    }
  }
});
```

---

## AzamPay

**Best For:** Developers wanting flexibility  
**Setup Time:** 10-15 minutes  
**Documentation:** Good  

### Pros
✅ Developer-first approach  
✅ Instant sandbox access  
✅ Modern API design  
✅ Support for AzamPesa wallet  

### Cons
❌ Newer player (less track record)  

### Credentials Needed
- App Name
- Client ID
- Client Secret

### Example
```javascript
const tzpay = new TzPay({
  environment: 'production',
  gateway: {
    azampay: {
      appName: 'your_app_name',
      clientId: 'your_client_id',
      clientSecret: 'your_client_secret'
    }
  }
});
```

---

## Comparison Table

| Feature | ClickPesa | Selcom | AzamPay |
|---------|----------|--------|---------|
| **Setup Complexity** | ⭐ Easy | ⭐⭐ Medium | ⭐ Easy |
| **Documentation** | ⭐⭐⭐ Excellent | ⭐⭐ Good | ⭐⭐ Good |
| **Sandbox** | ✅ Instant | ✅ Available | ✅ Instant |
| **M-Pesa** | ✅ | ✅ | ✅ |
| **Tigo Pesa** | ✅ | ✅ | ✅ |
| **Airtel Money** | ✅ | ✅ | ✅ |
| **Halotel Money** | ✅ | ✅ | ✅ |
| **Bill Payments** | ❌ | ✅ | ❌ |
| **Track Record** | Medium | High | New |

---

## Recommendation

### For Most Developers: **ClickPesa**
- Fastest to get started
- Best documentation
- Simplest API

### For Enterprises: **Selcom**
- Proven reliability
- Additional services (utility payments)
- Well-established in Tanzania

### For Modern Startups: **AzamPay**
- Developer-friendly
- Modern API design
- Good for future-proofing

---

## Multi-Gateway Strategy

You can configure multiple gateways and TzPay will use the first one available:

```javascript
const tzpay = new TzPay({
  environment: 'production',
  gateway: {
    clickpesa: { /* credentials */ },
    selcom: { /* credentials */ },
    azampay: { /* credentials */ }
  }
});

// TzPay will prefer ClickPesa, fallback to Selcom, then AzamPay
```

This provides redundancy in case one gateway has downtime.

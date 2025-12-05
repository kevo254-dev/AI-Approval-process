# M-Pesa Payment Integration Guide

## Overview

The IAP system uses Safaricom's M-Pesa Daraja API for seamless mobile money payments. Users can pay application, approval, amendment, and inspection fees directly through M-Pesa.

## Features

- **STK Push**: Automated payment prompts sent to user's phone
- **Real-time Callbacks**: Instant payment confirmation
- **Payment Tracking**: Complete payment history and receipts
- **Multiple Payment Types**:
  - Application Fee: KSh 2,000
  - Approval Fee: KSh 5,000
  - Amendment Fee: KSh 1,000
  - Inspection Fee: KSh 3,000

## Getting Started

### 1. Sandbox Setup (Development)

1. **Create Daraja Account**
   - Visit [Safaricom Daraja Portal](https://developer.safaricom.co.ke)
   - Register for a developer account
   - Create a new app

2. **Get Credentials**
   - Consumer Key
   - Consumer Secret
   - Test credentials (Shortcode: 174379)
   - Passkey

3. **Configure Environment**
   ```env
   MPESA_CONSUMER_KEY=your_consumer_key
   MPESA_CONSUMER_SECRET=your_consumer_secret
   MPESA_SHORTCODE=174379
   MPESA_PASSKEY=your_passkey
   MPESA_ENVIRONMENT=sandbox
   MPESA_CALLBACK_URL=https://your-ngrok-url.ngrok.io/api/payments/mpesa/callback
   ```

4. **Set Up Callback URL**
   - For local development, use [ngrok](https://ngrok.com)
   ```bash
   ngrok http 5000
   ```
   - Copy the HTTPS URL to `MPESA_CALLBACK_URL`

### 2. Production Setup

1. **Go Live Checklist**
   - Complete Daraja production onboarding
   - Get production credentials
   - Register your actual shortcode (Paybill/Till number)
   - Deploy to production with HTTPS
   - Update callback URL to production domain

2. **Production Configuration**
   ```env
   MPESA_ENVIRONMENT=production
   MPESA_SHORTCODE=your_actual_shortcode
   MPESA_CALLBACK_URL=https://yourdomain.com/api/payments/mpesa/callback
   ```

## API Endpoints

### 1. Get Fee Structure

```http
GET /api/payments/fees
```

**Response:**
```json
{
  "success": true,
  "data": {
    "application_fee": {
      "amount": 2000,
      "description": "Building plan submission fee",
      "currency": "KES"
    }
  }
}
```

### 2. Initiate Payment

```http
POST /api/payments/initiate
Authorization: Bearer {token}

{
  "applicationId": "app_id",
  "phoneNumber": "254712345678",
  "paymentType": "application_fee"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment initiated. Check your phone for M-Pesa prompt",
  "data": {
    "paymentId": "payment_id",
    "checkoutRequestId": "ws_CO_...",
    "amount": 2000,
    "phoneNumber": "254712345678"
  }
}
```

### 3. Check Payment Status

```http
GET /api/payments/{paymentId}/status
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "paymentId": "payment_id",
    "status": "completed",
    "amount": 2000,
    "mpesaReceiptNumber": "QAB1C2D3E4",
    "paidAt": "2024-12-05T14:30:00Z"
  }
}
```

### 4. Get Payment History

```http
GET /api/payments/history
Authorization: Bearer {token}
```

## Testing

### Sandbox Test Numbers

Safaricom provides these test numbers for sandbox:

| Phone Number | PIN  | Result   |
|--------------|------|----------|
| 254708374149 | N/A  | Success  |
| 254711222222 | N/A  | Failed   |

### Test Payment Flow

1. **Initiate Payment**
   ```bash
   curl -X POST http://localhost:5000/api/payments/initiate \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "applicationId": "APP-123",
       "phoneNumber": "254708374149",
       "paymentType": "application_fee"
     }'
   ```

2. **Wait for Callback**
   - In sandbox, callback is instant
   - Check server logs for callback data

3. **Verify Status**
   ```bash
   curl http://localhost:5000/api/payments/{paymentId}/status \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

## Payment Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant MPesa
    
    User->>Frontend: Submit application
    Frontend->>Backend: POST /api/payments/initiate
    Backend->>MPesa: STK Push request
    MPesa-->>User: Phone prompt
    User->>MPesa: Enter PIN
    MPesa->>Backend: Callback notification
    Backend-->>Frontend: Payment confirmed
    Frontend-->>User: Success message
```

## Error Handling

### Common Errors

1. **Insufficient Funds**
   ```json
   {
     "success": false,
     "data": {
       "status": "failed",
       "resultDesc": "The balance is insufficient for the transaction"
     }
   }
   ```

2. **User Cancelled**
   ```json
   {
     "success": false,
     "data": {
       "status": "failed",
       "resultDesc": "Request cancelled by user"
     }
   }
   ```

3. **Timeout**
   - If user doesn't complete payment within 60 seconds
   - Status remains "pending"
   - Can query status later

## Best Practices

1. **User Experience**
   - Show clear payment instructions
   - Display phone number for confirmation
   - Provide status updates
   - Show receipt after successful payment

2. **Error Handling**
   - Handle all possible result codes
   - Provide meaningful error messages
   - Allow payment retries
   - Log all transactions

3. **Security**
   - Validate callback data
   - Implement idempotency
   - Store payment evidence
   - Use HTTPS only

4. **Testing**
   - Test with sandbox thoroughly
   - Test all payment types
   - Test failure scenarios
   - Verify callback handling

## Troubleshooting

### Callback Not Received

1. **Check ngrok** (development)
   - Ensure ngrok is running
   - Verify callback URL in .env

2. **Check Firewall** (production)
   - Allow Safaricom IPs
   - Verify HTTPS certificate

### Payment Shows Pending

- Query M-Pesa status: `GET /api/payments/{id}/status`
- Check if user completed the prompt
- Verify callback was received
- Check server logs

### Invalid Phone Number

- Must be in format: 254XXXXXXXXX
- Remove spaces, dashes, or plus signs
- System automatically formats numbers

## Production Checklist

- [ ] Obtain production M-Pesa credentials
- [ ] Register production shortcode
- [ ] Deploy backend with HTTPS
- [ ] Update callback URL to production domain
- [ ] Register C2B URLs with Safaricom
- [ ] Test with small amounts first
- [ ] Set up payment monitoring
- [ ] Configure payment receipt generation
- [ ] Implement refund procedures
- [ ] Train support team

## Support

For M-Pesa integration issues:
- **Safaricom Support**: apiesasupport@safaricom.co.ke
- **IAP Support**: support@instantapproval.co.ke
- **Phone**: 0704072989

## Resources

- [Daraja API Documentation](https://developer.safaricom.co.ke/Documentation)
- [M-Pesa Integration Guide](https://developer.safaricom.co.ke/APIs/MpesaExpressSimulate)
- [Sandbox Testing](https://developer.safaricom.co.ke/test_credentials)

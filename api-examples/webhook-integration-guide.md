# GTProPortal Payment Gateway Webhook Integration Guide

## Overview

This document provides comprehensive integration instructions for the Government Internal Revenue Service (IRS) to receive real-time payment notifications from payment gateways when operators complete tax bill payments through the GTProPortal system.

## Webhook Endpoint Details

### **Primary Webhook URL**
```
POST https://your-domain.com/api/webhook/payment-notification
```

### **Status Monitoring URL**
```
GET https://your-domain.com/api/webhook/payment-notification/status
```

## Authentication & Security

### **Security Measures**
- **HTTPS Required**: All webhook calls must use HTTPS
- **IP Whitelisting**: Recommended to whitelist payment gateway IPs
- **Request Validation**: Comprehensive payload validation implemented
- **Audit Logging**: All webhook requests are logged for compliance

### **Headers Required**
```
Content-Type: application/json
Accept: application/json
User-Agent: PaymentGateway/1.0
```

## Request Payload Format

### **JSON Schema**
The webhook endpoint expects the following JSON payload structure:

```json
{
  "bankCode": "string",
  "bankName": "string", 
  "channelCode": "string",
  "customerId": "string",
  "hash": "string",
  "narration": "string",
  "provider": "string",
  "reference": "string",
  "sessionId": "string",
  "sourceAccount": "string",
  "sourceAccountName": "string",
  "sourceBank": "string",
  "sourceBankCode": "string",
  "status": "string",
  "tranResponseCode": "string",
  "tranResponseMessage": "string",
  "transactionAmount": "string",
  "transactionDate": "string",
  "transactionFee": "string",
  "transactionReference": "string",
  "virtualAccountName": "string",
  "virtualAccountNo": "string"
}
```

### **Required Fields**
- `reference` - Tax bill reference number (used to match payment to bill)
- `status` - Payment status (successful, failed, pending, etc.)
- `transactionAmount` - Payment amount as string
- `transactionDate` - Payment date/time
- `transactionReference` - Unique payment reference

### **Optional Fields**
All other fields are optional but recommended for complete audit trails.

## Payment Status Mapping

### **Supported Status Values**

| Payment Gateway Status | GTProPortal Status | Description |
|----------------------|-------------------|-------------|
| `successful`, `success`, `completed`, `paid` | `paid` | Payment completed successfully |
| `failed`, `error`, `declined` | `failed` | Payment failed or declined |
| `pending`, `processing` | `processing` | Payment in progress |
| Other values | `pending` | Unknown status, defaults to pending |

## Response Format

### **Successful Processing**
```json
{
  "success": true,
  "message": "Payment notification processed successfully",
  "tax_bill_id": 123,
  "bill_reference": "TB-001-123456",
  "status": "paid"
}
```

### **Tax Bill Not Found**
```json
{
  "success": true,
  "message": "Payment notification received but tax bill not found",
  "reference": "TB-001-123456"
}
```

### **Validation Error**
```json
{
  "success": false,
  "message": "Invalid payload format",
  "errors": {
    "reference": ["The reference field is required."],
    "status": ["The status field is required."]
  }
}
```

### **Server Error**
```json
{
  "success": false,
  "message": "Internal server error processing payment notification",
  "error": "Error details"
}
```

## Integration Examples

### **TechPay Integration**
```bash
curl -X POST https://your-domain.com/api/webhook/payment-notification \
  -H "Content-Type: application/json" \
  -H "User-Agent: TechPay/1.0" \
  -d '{
    "provider": "TechPay",
    "reference": "TB-001-123456",
    "status": "successful",
    "transactionAmount": "2500.00",
    "transactionDate": "2025-09-02T23:45:00Z",
    "transactionReference": "TP-2025-090223-001",
    "channelCode": "WEB",
    "bankName": "First Bank Nigeria",
    "sourceAccountName": "John Doe",
    "narration": "Tax payment for gaming winnings"
  }'
```

### **ETranzact Integration**
```bash
curl -X POST https://your-domain.com/api/webhook/payment-notification \
  -H "Content-Type: application/json" \
  -H "User-Agent: ETranzact/1.0" \
  -d '{
    "provider": "ETranzact",
    "reference": "TB-001-123456",
    "status": "completed",
    "transactionAmount": "2500.00",
    "transactionDate": "2025-09-02T23:45:00Z",
    "transactionReference": "ET-2025-090223-001",
    "channelCode": "BANK_TRANSFER",
    "bankCode": "011",
    "bankName": "First Bank Nigeria",
    "sourceAccount": "1234567890",
    "sourceAccountName": "Jane Smith"
  }'
```

### **UPPERLINK Integration**
```bash
curl -X POST https://your-domain.com/api/webhook/payment-notification \
  -H "Content-Type: application/json" \
  -H "User-Agent: UPPERLINK/1.0" \
  -d '{
    "provider": "UPPERLINK",
    "reference": "TB-001-123456",
    "status": "paid",
    "transactionAmount": "2500.00",
    "transactionDate": "2025-09-02T23:45:00Z",
    "transactionReference": "UL-2025-090223-001",
    "channelCode": "CARD",
    "virtualAccountNo": "9876543210",
    "virtualAccountName": "Lagos State Gaming Tax Collection"
  }'
```

## Error Handling & Retry Logic

### **Recommended Retry Strategy**
- **Initial Retry**: 30 seconds after first failure
- **Subsequent Retries**: Exponential backoff (1min, 2min, 4min, 8min)
- **Maximum Retries**: 5 attempts
- **Timeout**: 30 seconds per request

### **HTTP Status Codes**
- `200` - Success (payment processed)
- `400` - Bad Request (validation error)
- `404` - Not Found (invalid endpoint)
- `500` - Internal Server Error (system error)

## Monitoring & Debugging

### **Webhook Status Endpoint**
Monitor webhook health using the status endpoint:

```bash
curl -X GET https://your-domain.com/api/webhook/payment-notification/status
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total_notifications": 1250,
    "successful_payments": 1180,
    "failed_payments": 45,
    "pending_payments": 25,
    "last_notification": "2025-09-02T23:45:00Z",
    "webhook_url": "https://your-domain.com/api/webhook/payment-notification",
    "status": "active"
  }
}
```

### **Logging & Audit Trail**
All webhook requests are logged with:
- Complete request payload
- Response status and data
- Processing timestamps
- IP address and user agent
- Error details (if any)

## Testing & Validation

### **Test Payload**
Use this test payload to validate webhook integration:

```json
{
  "bankCode": "011",
  "bankName": "First Bank Nigeria",
  "channelCode": "WEB",
  "customerId": "TEST_CUSTOMER",
  "hash": "test_hash_value",
  "narration": "Test payment for tax bill",
  "provider": "TEST_GATEWAY",
  "reference": "TB-TEST-123456",
  "sessionId": "test_session_123",
  "sourceAccount": "1234567890",
  "sourceAccountName": "Test User",
  "sourceBank": "First Bank Nigeria",
  "sourceBankCode": "011",
  "status": "successful",
  "tranResponseCode": "00",
  "tranResponseMessage": "Transaction successful",
  "transactionAmount": "1000.00",
  "transactionDate": "2025-09-02T23:45:00Z",
  "transactionFee": "50.00",
  "transactionReference": "TEST_REF_123456",
  "virtualAccountName": "Test Virtual Account",
  "virtualAccountNo": "9876543210"
}
```

### **Expected Test Response**
```json
{
  "success": true,
  "message": "Payment notification received but tax bill not found",
  "reference": "TB-TEST-123456"
}
```

## Security Considerations

### **Data Protection**
- All payment data is encrypted in transit and at rest
- PCI DSS compliance for card payment data
- GDPR compliance for personal data handling
- Regular security audits and penetration testing

### **Access Control**
- Webhook endpoints are publicly accessible but validated
- Rate limiting implemented to prevent abuse
- IP whitelisting recommended for production
- Request signing validation (optional)

## Support & Contact

### **Technical Support**
- **Email**: tech-support@gtproportal.com
- **Phone**: +234-XXX-XXX-XXXX
- **Hours**: 24/7 for critical payment issues

### **Integration Support**
- **Documentation**: Available at /api/docs
- **Swagger UI**: Interactive API testing interface
- **Test Environment**: Available for integration testing
- **Webhook Testing**: Real-time webhook testing tools

## Compliance & Regulatory

### **Regulatory Compliance**
- **CBN Guidelines**: Compliant with Central Bank of Nigeria regulations
- **FIRS Requirements**: Meets Federal Inland Revenue Service standards
- **Lagos State Tax Laws**: Aligned with state gaming tax regulations
- **Data Protection**: NDPR (Nigeria Data Protection Regulation) compliant

### **Audit Requirements**
- Complete transaction audit trails maintained
- Real-time reporting to regulatory authorities
- Automated compliance monitoring and alerting
- Regular compliance reports and certifications

## Change Log

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-09-02 | Initial webhook implementation |
| | | - Payment notification processing |
| | | - Tax bill status updates |
| | | - Comprehensive logging and audit |

---

**Document Version**: 1.0  
**Last Updated**: September 2, 2025  
**Next Review**: December 2, 2025

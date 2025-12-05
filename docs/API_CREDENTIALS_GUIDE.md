# API Credentials Acquisition Guide

Guide for obtaining API credentials from Kenyan professional regulatory bodies.

## Overview

The IAP system integrates with four major professional regulatory bodies in Kenya:
1. **EBK** - Engineers Board of Kenya
2. **BORAQS** - Board of Registration of Architects & Quantity Surveyors
3. **NCA** - National Construction Authority
4. **ISK** - Institution of Surveyors of Kenya

Each organization has different API access procedures and requirements.

---

## Engineers Board of Kenya (EBK)

### Contact Information
- **Website:** [https://ebk.go.ke](https://ebk.go.ke)
- **Email:** info@ebk.go.ke
- **Phone:** +254 20 271 5697
- **Address:** Popo Road, Off Mombasa Road, Nairobi

### API Access Process

1. **Initial Application**
   - Download API access application form from EBK website
   - Fill in organization details and intended use case
   - Attach:
     - Certificate of incorporation
     - KRA PIN certificate
     - Letter explaining the integration purpose
     - Technical documentation of your system

2. **Submit Application**
   - Email completed application to: api@ebk.go.ke
   - CC: info@ebk.go.ke
   - Subject: "API Access Request - [Your Organization Name]"

3. **Technical Review**
   - EBK technical team reviews your application (7-14 days)
   - They may request additional documentation
   - Be prepared to demonstrate your security measures

4. **API Agreement**
   - Sign API usage agreement
   - Agree to data protection terms
   - Commit to rate limiting and fair use policies

5. **Credentials Provisioning**
   -Once approved, you'll receive:
     - **Client ID**: OAuth 2.0 client identifier
     - **Client Secret**: OAuth 2.0 client secret
     - **Token URL**: Authentication endpoint
     - **API Base URL**: Main API endpoint
     - **Rate Limits**: Requests per minute/hour

### API Configuration

Add to your `.env` file:
```env
EBK_CLIENT_ID=your_client_id_here
EBK_CLIENT_SECRET=your_client_secret_here
EBK_TOKEN_URL=https://ebk.go.ke/api/oauth/token
EBK_BASE_URL=https://ebk.go.ke/api
```

### Testing

EBK provides a sandbox environment:
- **Sandbox URL:** https://sandbox.ebk.go.ke/api
- Test credentials are provided during onboarding
- Sandbox has sample data for integration testing

---

## Board of Registration of Architects & Quantity Surveyors (BORAQS)

### Contact Information
- **Website:** [https://boraqs.go.ke](https://boraqs.go.ke)
- **Email:** info@boraqs.go.ke
- **Phone:** +254 20 272 5551
- **Address:** Bishops Road, Nairobi

### API Access Process

1. **Online Application**
   - Visit BORAQS developer portal (if available)
   - Create developer account
   - Submit API access request form

2. **Documentation Required**
   - Organization registration documents
   - System architecture diagram
   - Data security and privacy policies
   - Use case description

3. **API Key Issuance**
   - BORAQS uses API key authentication
   - Processing time: 5-10 business days
   - Renewal required annually

### API Configuration

```env
BORAQS_API_KEY=your_api_key_here
BORAQS_BASE_URL=https://boraqs.go.ke/api
```

### Rate Limits

- **Standard Tier:** 1000 requests/day
- **Premium Tier:** 10,000 requests/day (requires approval)
- **Burst Limit:** 10 requests/second

---

## National Construction Authority (NCA)

### Contact Information
- **Website:** [https://nca.go.ke](https://nca.go.ke)
- **Email:** info@nca.go.ke
- **Phone:** +254 20 260 4151
- **Address:** Hill Park Building, Upper Hill, Nairobi

### API Access Process

1. **Registration**
   - Register on NCA contractor verification platform
   - Request API access through the portal
   - Pay API access fee (if applicable)

2. **Required Documents**
   - Valid business registration
   - Technical capability documentation
   - Security compliance certificate
   - SLA agreement

3. **API Access Levels**
   - **Basic:** Verification only
   - **Standard:** Verification + contractor details
   - **Premium:** Full data access including compliance history

### API Configuration

```env
NCA_API_KEY=your_api_key_here
NCA_BASE_URL=https://nca.go.ke/api
```

### Important Notes

- NCA API includes both contractor and consultant verification
- Different endpoints for different contractor classes (NCA1-NCA8)
- Historical data access requires premium tier

---

## Institution of Surveyors of Kenya (ISK)

### Contact Information
- **Website:** [https://isk.or.ke](https://isk.or.ke)
- **Email:** secretary@isk.or.ke
- **Phone:** +254 20 272 2610
- **Address:** Ruaraka, Nairobi

### API Access Process

1. **Membership Verification**
   - Must be a registered organization with ISK affiliation
   - Or have a valid partnership agreement

2. **Application Process**
   - Email request to: tech@isk.or.ke
   - Include:
     - Organization details
     - Integration purpose
     - Expected query volume
     - Security measures documentation

3. **API Provisioning**
   - ISK provides API key upon approval
   - Processing time: 3-7 business days
   - Annual renewal required

### API Configuration

```env
ISK_API_KEY=your_api_key_here
ISK_BASE_URL=https://isk.or.ke/api
```

### Coverage

ISK API provides verification for:
- Land Surveyors
- Quantity Surveyors
- Geomatic Engineers
- Valuation Surveyors

---

## General Tips for All APIs

### 1. Prepare Common Documents

Before contacting any organization, prepare:
- **Certificate of Incorporation**
- **KRA PIN Certificate**
- **System Architecture Diagram**
- **Data Protection Policy**
- **API Integration Plan**
- **Security Compliance Documentation**

### 2. Timeline Expectations

- Application processing: 5-14 business days
- Technical review: Additional 7-14 days
- Total time: 2-4 weeks per organization

### 3. Costs

- Most organizations charge annual API access fees
- Fees range from KES 10,000 to KES 50,000 per year
- Premium tiers may cost more

### 4. Legal Requirements

All APIs require:
- Compliance with Kenya Data Protection Act, 2019
- Secure data transmission (HTTPS/TLS)
- Audit logging of all API requests
- Data retention policies
- User consent management

### 5. Testing Strategy

1. Start with sandbox/test environments
2. Test with sample registration numbers
3. Verify error handling
4. Test rate limiting
5. Load test within limits
6. Document all edge cases

---

## Troubleshooting

### Application Rejected

**Common reasons:**
- Incomplete documentation
- Inadequate security measures
- Unclear use case
- Non-compliance with data protection laws

**Solutions:**
- Provide additional documentation
- Engage a data protection officer
- Schedule a meeting with the technical team

### API Access Revoked

**Common reasons:**
- Rate limit violations
- Terms of service violations
- Expired credentials
- Non-payment of fees

**Solutions:**
- Contact support immediately
- Review and fix violations
- Renew credentials/subscriptions

---

## Support Contacts

For technical issues with IAP system's API integration:
- **Email:** support@instantapproval.co.ke
- **Phone:** 0704072989
- **Developers:** Kelvin Karani, Margaret Waithera

---

## Compliance Checklist

Before going live with real API integrations:

- [ ] Obtained all required API credentials
- [ ] Tested in sandbox environments
- [ ] Implemented rate limiting
- [ ] Set up error logging
- [ ] Configured caching (1-hour TTL recommended)
- [ ] Implemented fallback mechanisms
- [ ] Documented API usage in privacy policy
- [ ] Set up monitoring for API health
- [ ] Configured secrets in production environment
- [ ] Tested production credentials
- [ ] Updated team documentation
- [ ] Trained support team on API limitations

---

## Alternative: Temporary Solution

If you cannot obtain API credentials immediately:

1. **Use Mock Data** (development only)
   - Set `USE_REAL_API=false` in environment variables
   - System will use built-in mock data
   - Clearly label as "Demo Mode" in UI

2. **Manual Verification**
   - Implement admin panel for manual verification
   - County officials manually verify credentials
   - Upload scanned certificates as temporary proof

3. **Gradual Migration**
   - Start with one or two APIs
   - Add others as credentials become available
   - System supports partial integration

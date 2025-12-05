# Security Policy

## Supported Versions

We release patches for security vulnerabilities for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 2.0.x   | :white_check_mark: |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

We take the security of the Instant Approval Processes (IAP) system seriously. If you discover a security vulnerability, please follow these steps:

### 1. Do NOT disclose publicly

Please do not create a public GitHub issue for security vulnerabilities.

### 2. Contact us privately

Send an email to: **security@instantapproval.co.ke** or call **0704072989**

Include in your report:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### 3. Response Timeline

- **Initial Response**: Within 48 hours
- **Status Update**: Within 7 days
- **Fix Timeline**: Depends on severity
  - Critical: 24-48 hours
  - High: 7 days
  - Medium: 30 days
  - Low: 90 days

### 4. Disclosure Policy

- We will acknowledge your report within 48 hours
- We will provide regular updates on our progress
- We will notify you when the vulnerability is fixed
- We will publicly disclose the vulnerability after a fix is released
- We will credit you for the discovery (unless you prefer to remain anonymous)

## Security Best Practices

### For Users

1. **Keep credentials secure**
   - Never share your password
   - Use strong, unique passwords
   - Enable two-factor authentication (when available)

2. **Verify M-Pesa transactions**
   - Always confirm transaction details
   - Report suspicious payment requests
   - Keep payment receipts

3. **Protect sensitive data**
   - Don't share building plans publicly before approval
   - Verify recipient before sending documents

### For Developers

1. **Environment Variables**
   - Never commit `.env` files
   - Use strong secrets in production
   - Rotate API keys regularly

2. **Dependencies**
   - Keep dependencies updated
   - Run `npm audit` regularly
   - Review dependency security advisories

3. **API Security**
   - Validate all inputs
   - Use rate limiting
   - Implement proper authentication
   - Sanitize database queries

4. **Data Protection**
   - Encrypt sensitive data at rest
   - Use HTTPS for all communications
   - Implement proper access controls
   - Follow GDPR and Kenya Data Protection Act

## Known Security Considerations

### M-Pesa Integration

- Callback URLs must be HTTPS in production
- Validate all callback data
- Implement idempotency for payment processing

### File Uploads

- Validate file types
- Scan uploaded files for malware
- Limit file sizes
- Store files securely

### API Authentication

- JWT tokens expire after 24 hours
- Refresh tokens expire after 7 days
- Implement rate limiting on auth endpoints

## Security Updates

We will notify users of security updates through:
- GitHub Security Advisories
- Email notifications (for registered users)
- In-app notifications

## Compliance

This system complies with:
- Kenya Data Protection Act (2019)
- GDPR (where applicable)
- PCI DSS (for payment processing)

## Contact

For security concerns:
- **Email**: security@instantapproval.co.ke
- **Phone**: 0704072989
- **Developers**: Kelvin Karani, Margaret Waithera

## Attribution

We appreciate security researchers who help keep IAP secure. Responsible disclosure is greatly appreciated.

const axios = require('axios');
const crypto = require('crypto');

class MpesaService {
    constructor() {
        this.consumerKey = process.env.MPESA_CONSUMER_KEY;
        this.consumerSecret = process.env.MPESA_CONSUMER_SECRET;
        this.shortCode = process.env.MPESA_SHORTCODE;
        this.passkey = process.env.MPESA_PASSKEY;
        this.environment = process.env.MPESA_ENVIRONMENT || 'sandbox';

        // API URLs
        this.baseUrl = this.environment === 'production'
            ? 'https://api.safaricom.co.ke'
            : 'https://sandbox.safaricom.co.ke';

        this.callbackUrl = process.env.MPESA_CALLBACK_URL;
        this.accessToken = null;
        this.tokenExpiry = null;
    }

    /**
     * Get OAuth access token
     */
    async getAccessToken() {
        // Return cached token if still valid
        if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
            return this.accessToken;
        }

        try {
            const auth = Buffer.from(`${this.consumerKey}:${this.consumerSecret}`).toString('base64');

            const response = await axios.get(`${this.baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
                headers: {
                    Authorization: `Basic ${auth}`
                }
            });

            this.accessToken = response.data.access_token;
            // Token expires in 3599 seconds, cache for 3500 seconds (safety margin)
            this.tokenExpiry = new Date(Date.now() + 3500 * 1000);

            return this.accessToken;
        } catch (error) {
            console.error('M-Pesa auth error:', error.response?.data || error.message);
            throw new Error('Failed to get M-Pesa access token');
        }
    }

    /**
     * Generate password for STK Push
     */
    generatePassword() {
        const timestamp = this.getTimestamp();
        const password = Buffer.from(`${this.shortCode}${this.passkey}${timestamp}`).toString('base64');
        return { password, timestamp };
    }

    /**
     * Get current timestamp in M-Pesa format
     */
    getTimestamp() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');

        return `${year}${month}${day}${hours}${minutes}${seconds}`;
    }

    /**
     * Format phone number to M-Pesa format (254XXXXXXXXX)
     */
    formatPhoneNumber(phone) {
        // Remove any spaces, dashes, or plus signs
        let formatted = phone.replace(/[\s\-\+]/g, '');

        // If starts with 0, replace with 254
        if (formatted.startsWith('0')) {
            formatted = '254' + formatted.substring(1);
        }

        // If doesn't start with 254, add it
        if (!formatted.startsWith('254')) {
            formatted = '254' + formatted;
        }

        return formatted;
    }

    /**
     * Initiate STK Push payment
     * @param {Object} paymentData - Payment details
     * @returns {Promise<Object>} - M-Pesa response
     */
    async initiateSTKPush(paymentData) {
        const { phoneNumber, amount, accountReference, transactionDesc } = paymentData;

        try {
            const accessToken = await this.getAccessToken();
            const { password, timestamp } = this.generatePassword();
            const formattedPhone = this.formatPhoneNumber(phoneNumber);

            const payload = {
                BusinessShortCode: this.shortCode,
                Password: password,
                Timestamp: timestamp,
                TransactionType: 'CustomerPayBillOnline',
                Amount: Math.round(amount), // M-Pesa requires integer
                PartyA: formattedPhone,
                PartyB: this.shortCode,
                PhoneNumber: formattedPhone,
                CallBackURL: this.callbackUrl,
                AccountReference: accountReference,
                TransactionDesc: transactionDesc || 'Building Approval Payment'
            };

            const response = await axios.post(
                `${this.baseUrl}/mpesa/stkpush/v1/processrequest`,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('STK Push error:', error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data || error.message
            };
        }
    }

    /**
     * Query STK Push transaction status
     * @param {String} checkoutRequestId - Checkout request ID from STK Push
     */
    async querySTKPushStatus(checkoutRequestId) {
        try {
            const accessToken = await this.getAccessToken();
            const { password, timestamp } = this.generatePassword();

            const payload = {
                BusinessShortCode: this.shortCode,
                Password: password,
                Timestamp: timestamp,
                CheckoutRequestID: checkoutRequestId
            };

            const response = await axios.post(
                `${this.baseUrl}/mpesa/stkpushquery/v1/query`,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('STK Query error:', error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data || error.message
            };
        }
    }

    /**
     * Verify callback data
     * @param {Object} callbackData - Data from M-Pesa callback
     */
    parseCallback(callbackData) {
        const body = callbackData.Body?.stkCallback;

        if (!body) {
            return { success: false, error: 'Invalid callback data' };
        }

        const result = {
            merchantRequestId: body.MerchantRequestID,
            checkoutRequestId: body.CheckoutRequestID,
            resultCode: body.ResultCode,
            resultDesc: body.ResultDesc
        };

        // If successful payment, extract metadata
        if (body.ResultCode === 0 && body.CallbackMetadata) {
            const metadata = body.CallbackMetadata.Item;

            result.amount = metadata.find(item => item.Name === 'Amount')?.Value;
            result.receiptNumber = metadata.find(item => item.Name === 'MpesaReceiptNumber')?.Value;
            result.transactionDate = metadata.find(item => item.Name === 'TransactionDate')?.Value;
            result.phoneNumber = metadata.find(item => item.Name === 'PhoneNumber')?.Value;
        }

        return {
            success: body.ResultCode === 0,
            data: result
        };
    }

    /**
     * Register C2B URLs (for production use)
     */
    async registerC2BUrls(validationUrl, confirmationUrl) {
        try {
            const accessToken = await this.getAccessToken();

            const payload = {
                ShortCode: this.shortCode,
                ResponseType: 'Completed',
                ConfirmationURL: confirmationUrl,
                ValidationURL: validationUrl
            };

            const response = await axios.post(
                `${this.baseUrl}/mpesa/c2b/v1/registerurl`,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('C2B URL registration error:', error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data || error.message
            };
        }
    }
}

module.exports = new MpesaService();

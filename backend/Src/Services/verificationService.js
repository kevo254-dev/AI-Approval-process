const axios = require('axios');
const config = require('../config/env');

class VerificationService {
    constructor() {
        this.baseURL = config.verificationServiceUrl;
        this.client = axios.create({
            baseURL: this.baseURL,
            timeout: 30000, // 30 seconds
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    /**
     * Verify professional credentials with respective board
     * @param {Object} credentials - Professional credentials
     * @returns {Promise<Object>} Verification results
     */
    async verifyProfessional(credentials) {
        try {
            const response = await this.client.post('/verify/professional', credentials);
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('Verification Service Error:', error.message);
            return {
                success: false,
                error: error.response?.data?.error || 'Verification failed. Please try again later.'
            };
        }
    }

    /**
     * Verify with EBK (Engineers Board of Kenya)
     * @param {string} registrationNumber - EBK registration number
     * @returns {Promise<Object>} Verification results
     */
    async verifyEBK(registrationNumber) {
        try {
            const response = await this.client.post('/verify/ebk', { registrationNumber });
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('EBK Verification Error:', error.message);
            return {
                success: false,
                error: error.response?.data?.error || 'EBK verification failed.'
            };
        }
    }

    /**
     * Verify with BORAQS (Board of Registration of Architects & Quantity Surveyors)
     * @param {string} registrationNumber - BORAQS registration number
     * @returns {Promise<Object>} Verification results
     */
    async verifyBORAQS(registrationNumber) {
        try {
            const response = await this.client.post('/verify/boraqs', { registrationNumber });
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('BORAQS Verification Error:', error.message);
            return {
                success: false,
                error: error.response?.data?.error || 'BORAQS verification failed.'
            };
        }
    }

    /**
     * Verify with NCA (National Construction Authority)
     * @param {string} registrationNumber - NCA registration number
     * @returns {Promise<Object>} Verification results
     */
    async verifyNCA(registrationNumber) {
        try {
            const response = await this.client.post('/verify/nca', { registrationNumber });
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('NCA Verification Error:', error.message);
            return {
                success: false,
                error: error.response?.data?.error || 'NCA verification failed.'
            };
        }
    }

    /**
     * Verify with ISK (Institution of Surveyors of Kenya)
     * @param {string} registrationNumber - ISK registration number
     * @returns {Promise<Object>} Verification results
     */
    async verifyISK(registrationNumber) {
        try {
            const response = await this.client.post('/verify/isk', { registrationNumber });
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('ISK Verification Error:', error.message);
            return {
                success: false,
                error: error.response?.data &&.error || 'ISK verification failed.'
            };
        }
    }

    /**
     * Check if verification service is healthy
     * @returns {Promise<boolean>} Health status
     */
    async checkHealth() {
        try {
            const response = await this.client.get('/health');
            return response.status === 200;
        } catch (error) {
            console.error('Verification Service Health Check Failed:', error.message);
            return false;
        }
    }
}

module.exports = new VerificationService();

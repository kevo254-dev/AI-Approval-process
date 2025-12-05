const axios = require('axios');
const config = require('../config/env');

class AIService {
    constructor() {
        this.baseURL = config.aiServiceUrl;
        this.client = axios.create({
            baseURL: this.baseURL,
            timeout: 60000, // 60 seconds for AI processing
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    /**
     * Analyze building plans using AI service
     * @param {Object} analysisData - Data for analysis including file paths and project info
     * @returns {Promise<Object>} Analysis results
     */
    async analyzeBuildingPlans(analysisData) {
        try {
            const response = await this.client.post('/analyze/drawings', analysisData);
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('AI Service Error:', error.message);
            return {
                success: false,
                error: error.response?.data?.error || 'AI analysis failed. Please try again later.'
            };
        }
    }

    /**
     * Check compliance with Kenya Building Code
     * @param {Object} complianceData - Data for compliance checking
     * @returns {Promise<Object>} Compliance results
     */
    async checkCompliance(complianceData) {
        try {
            const response = await this.client.post('/analyze/compliance', complianceData);
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('AI Service Error:', error.message);
            return {
                success: false,
                error: error.response?.data?.error || 'Compliance check failed. Please try again later.'
            };
        }
    }

    /**
     * Calculate Floor Area Ratio (FAR)
     * @param {Object} farData - Plot size and building dimensions
     * @returns {Promise<Object>} FAR calculation results
     */
    async calculateFAR(farData) {
        try {
            const response = await this.client.post('/analyze/far', farData);
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('AI Service Error:', error.message);
            return {
                success: false,
                error: error.response?.data?.error || 'FAR calculation failed. Please try again later.'
            };
        }
    }

    /**
     * Check if AI service is healthy
     * @returns {Promise<boolean>} Health status
     */
    async checkHealth() {
        try {
            const response = await this.client.get('/health');
            return response.status === 200;
        } catch (error) {
            console.error('AI Service Health Check Failed:', error.message);
            return false;
        }
    }
}

module.exports = new AIService();

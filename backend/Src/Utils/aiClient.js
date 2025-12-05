/**
 * Minimal AI service client used by controllers.
 * Wraps HTTP calls to ai_service and centralizes timeout handling.
 */
const axios = require('axios');
const AI_URL = process.env.AI_SERVICE_URL || 'http://ai_service:8000';

const client = axios.create({
  baseURL: AI_URL,
  timeout: 30000
});

async function analyzeByUrl(payload) {
  // payload: { jobId, url, ... }
  const res = await client.post('/analyze-by-url', payload);
  return res.data;
}

async function analyzeFile(fileBuffer, filename) {
  const FormData = require('form-data');
  const form = new FormData();
  form.append('file', fileBuffer, { filename });
  const headers = form.getHeaders();
  const res = await client.post('/analyze', form, { headers });
  return res.data;
}

module.exports = { analyzeByUrl, analyzeFile };

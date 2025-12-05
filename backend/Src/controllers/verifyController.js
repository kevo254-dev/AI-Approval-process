const axios = require('axios');
const logger = require('../utils/logger');

const VERIFY_URL = process.env.VERIFY_SERVICE_URL || 'http://verify_service:8001';

exports.verifyLicense = async (req, res) => {
  const { licenseType, licenseNumber, name } = req.body;
  try {
    // for NCA we use x-api-key header, for EBK we expect bearer token - the verify service mock handles this
    const headers = {};
    if (process.env.NCA_API_KEY) headers['x-api-key'] = process.env.NCA_API_KEY;
    const r = await axios.post(`${VERIFY_URL}/api/verify/license`, { licenseType, licenseNumber, name }, { headers, timeout: 10000 });
    res.json(r.data);
  } catch (err) {
    logger.error('verifyLicense error: ' + (err.response?.data || err.message));
    res.status(500).json({ ok: false, reason: 'verify_service_error' });
  }
};

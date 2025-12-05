const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { authMiddleware, requireRole } = require('../middleware/auth');

router.post('/', authMiddleware, requireRole(['client']), jobController.postJob);
router.get('/', jobController.listJobs);
router.post('/:id/pick', authMiddleware, requireRole(['professional']), jobController.pickJob);

module.exports = router;

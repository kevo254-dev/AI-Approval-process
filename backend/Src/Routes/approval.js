const express = require('express');
const router = express.Router();
const approvalController = require('../controllers/approvalController');
const { authMiddleware, requireRole } = require('../middleware/auth');

router.get('/', authMiddleware, approvalController.list);
router.get('/:id', authMiddleware, approvalController.get);
router.post('/:id/update', authMiddleware, requireRole(['admin']), approvalController.update);

module.exports = router;

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, requireRole } = require('../middleware/auth');

router.get('/me', authMiddleware, userController.getMe);

// admin-only listing
router.get('/', authMiddleware, requireRole(['admin']), userController.listAll);

// upload documents route handled in users controller via middleware (already in users.js above)
// but we expose it via a dedicated route file if needed (example earlier)

module.exports = router;

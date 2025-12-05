const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    getDashboardStats,
    getRecentProjects,
    getAnalytics
} = require('../controllers/dashboardController');

// All routes are protected
router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/recent-projects', getRecentProjects);
router.get('/analytics', getAnalytics);

module.exports = router;

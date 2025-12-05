const Project = require('../models/Project');
const User = require('../models/User');
const Professional = require('../models/Professional');
const Approval = require('../models/Approval');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
exports.getDashboardStats = async (req, res, next) => {
    try {
        const stats = {};

        if (req.user.role === 'applicant') {
            // User's project statistics
            const totalProjects = await Project.countDocuments({ owner: req.user.id });
            const approved = await Project.countDocuments({ owner: req.user.id, status: 'approved' });
            const pending = await Project.countDocuments({ owner: req.user.id, status: 'submitted' });
            const underReview = await Project.countDocuments({ owner: req.user.id, status: 'under_review' });

            stats.totalProjects = totalProjects;
            stats.approved = approved;
            stats.pending = pending;
            stats.underReview = underReview;

        } else if (req.user.role === 'county_official') {
            // County statistics
            const query = { county: req.user.county };
            const totalProjects = await Project.countDocuments(query);
            const approved = await Project.countDocuments({ ...query, status: 'approved' });
            const pending = await Project.countDocuments({ ...query, status: 'submitted' });
            const underReview = await Project.countDocuments({ ...query, status: 'under_review' });

            stats.totalProjects = totalProjects;
            stats.approved = approved;
            stats.pending = pending;
            stats.underReview = underReview;
            stats.county = req.user.county;

        } else if (req.user.role === 'admin') {
            // Global statistics
            const totalProjects = await Project.countDocuments();
            const totalUsers = await User.countDocuments();
            const totalProfessionals = await Professional.countDocuments({ verified: true });
            const approved = await Project.countDocuments({ status: 'approved' });
            const pending = await Project.countDocuments({ status: 'submitted' });
            const underReview = await Project.countDocuments({ status: 'under_review' });

            stats.totalProjects = totalProjects;
            stats.totalUsers = totalUsers;
            stats.totalProfessionals = totalProfessionals;
            stats.approved = approved;
            stats.pending = pending;
            stats.underReview = underReview;
        }

        res.status(200).json({
            success: true,
            data: stats
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get recent projects
 * @route   GET /api/dashboard/recent-projects
 * @access  Private
 */
exports.getRecentProjects = async (req, res, next) => {
    try {
        const query = {};

        if (req.user.role === 'applicant') {
            query.owner = req.user.id;
        } else if (req.user.role === 'county_official') {
            query.county = req.user.county;
        }

        const projects = await Project.find(query)
            .populate('owner', 'firstName lastName')
            .sort({ createdAt: -1 })
            .limit(5);

        res.status(200).json({
            success: true,
            data: projects
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get analytics data
 * @route   GET /api/dashboard/analytics
 * @access  Private
 */
exports.getAnalytics = async (req, res, next) => {
    try {
        const { timeframe = '30' } = req.query; // days
        const days = parseInt(timeframe);
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const query = { createdAt: { $gte: startDate } };

        if (req.user.role === 'applicant') {
            query.owner = req.user.id;
        } else if (req.user.role === 'county_official') {
            query.county = req.user.county;
        }

        // Projects by status
        const projectsByStatus = await Project.aggregate([
            { $match: query },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        // Projects by county (for admin)
        let projectsByCounty = [];
        if (req.user.role === 'admin') {
            projectsByCounty = await Project.aggregate([
                { $match: { createdAt: { $gte: startDate } } },
                { $group: { _id: '$county', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]);
        }

        // Projects over time
        const projectsOverTime = await Project.aggregate([
            { $match: query },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Average processing time
        const avgProcessingTime = await Approval.aggregate([
            { $match: { status: 'approved', createdAt: { $gte: startDate } } },
            {
                $project: {
                    processingTime: {
                        $subtract: ['$approvedAt', '$createdAt']
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    avgTime: { $avg: '$processingTime' }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            data: {
                projectsByStatus,
                projectsByCounty,
                projectsOverTime,
                avgProcessingTime: avgProcessingTime[0]?.avgTime || 0
            }
        });
    } catch (error) {
        next(error);
    }
};

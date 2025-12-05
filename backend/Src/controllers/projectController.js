const Project = require('../models/Project');
const aiService = require('../services/aiService');
const emailService = require('../services/emailService');

/**
 * @desc    Get all projects
 * @route   GET /api/projects
 * @access  Private
 */
exports.getProjects = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, status, county } = req.query;

        const query = {};

        // Filter by user role
        if (req.user.role === 'applicant') {
            query.owner = req.user.id;
        } else if (req.user.role === 'county_official' && req.user.county) {
            query.county = req.user.county;
        }

        if (status) query.status = status;
        if (county && req.user.role === 'admin') query.county = county;

        const projects = await Project.find(query)
            .populate('owner', 'firstName lastName email')
            .populate('reviewedBy', 'firstName lastName')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Project.countDocuments(query);

        res.status(200).json({
            success: true,
            data: projects,
            pagination: {
                total: count,
                page: parseInt(page),
                pages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get single project
 * @route   GET /api/projects/:id
 * @access  Private
 */
exports.getProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('owner', 'firstName lastName email phoneNumber')
            .populate('reviewedBy', 'firstName lastName email');

        if (!project) {
            return res.status(404).json({
                success: false,
                error: 'Project not found'
            });
        }

        // Check permissions
        if (req.user.role === 'applicant' && project.owner._id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to access this project'
            });
        }

        res.status(200).json({
            success: true,
            data: project
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Create new project
 * @route   POST /api/projects
 * @access  Private
 */
exports.createProject = async (req, res, next) => {
    try {
        req.body.owner = req.user.id;

        const project = await Project.create(req.body);

        res.status(201).json({
            success: true,
            data: project
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update project
 * @route   PUT /api/projects/:id
 * @access  Private
 */
exports.updateProject = async (req, res, next) => {
    try {
        let project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                error: 'Project not found'
            });
        }

        // Check ownership
        if (project.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to update this project'
            });
        }

        project = await Project.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: project
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete project
 * @route   DELETE /api/projects/:id
 * @access  Private
 */
exports.deleteProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                error: 'Project not found'
            });
        }

        // Check ownership
        if (project.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to delete this project'
            });
        }

        await project.deleteOne();

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Upload project documents
 * @route   POST /api/projects/:id/upload
 * @access  Private
 */
exports.uploadDocuments = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                error: 'Project not found'
            });
        }

        // Check ownership
        if (project.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to upload documents to this project'
            });
        }

        // Process uploaded files
        const files = req.files || [req.file];
        const documents = files.map(file => ({
            name: file.originalname,
            type: req.body.documentType || 'other',
            url: `/uploads/${file.filename}`,
            filename: file.filename,
            size: file.size,
            uploadedAt: Date.now()
        }));

        project.documents.push(...documents);
        await project.save();

        res.status(200).json({
            success: true,
            data: project
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Submit project for review
 * @route   POST /api/projects/:id/submit
 * @access  Private
 */
exports.submitProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                error: 'Project not found'
            });
        }

        // Check ownership
        if (project.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to submit this project'
            });
        }

        // Validate project has required documents
        if (project.documents.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Please upload at least one document before submitting'
            });
        }

        project.status = 'submitted';
        project.submittedAt = Date.now();
        await project.save();

        // Trigger AI analysis
        const analysisResult = await aiService.analyzeBuildingPlans({
            projectId: project._id,
            documents: project.documents,
            county: project.county,
            projectType: project.projectType,
            plotSize: project.plotSize
        });

        if (analysisResult.success) {
            project.aiAnalysis = analysisResult.data;
            project.status = 'under_review';
            await project.save();
        }

        res.status(200).json({
            success: true,
            data: project
        });
    } catch (error) {
        next(error);
    }
};

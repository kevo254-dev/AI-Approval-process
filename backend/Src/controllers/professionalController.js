const Professional = require('../models/Professional');
const verificationService = require('../services/verificationService');

/**
 * @desc    Get all professionals
 * @route   GET /api/professionals
 * @access  Public
 */
exports.getProfessionals = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, profession, verified, county } = req.query;

        const query = {};
        if (profession) query.profession = profession;
        if (verified !== undefined) query.verified = verified === 'true';
        if (county) query.counties = county;

        const professionals = await Professional.find(query)
            .populate('userId', 'firstName lastName email phoneNumber')
            .sort({ 'rating.average': -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Professional.countDocuments(query);

        res.status(200).json({
            success: true,
            data: professionals,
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
 * @desc    Get single professional
 * @route   GET /api/professionals/:id
 * @access  Public
 */
exports.getProfessional = async (req, res, next) => {
    try {
        const professional = await Professional.findById(req.params.id)
            .populate('userId', 'firstName lastName email phoneNumber')
            .populate('reviews.reviewedBy', 'firstName lastName');

        if (!professional) {
            return res.status(404).json({
                success: false,
                error: 'Professional not found'
            });
        }

        res.status(200).json({
            success: true,
            data: professional
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Register as professional
 * @route   POST /api/professionals/register
 * @access  Private
 */
exports.registerProfessional = async (req, res, next) => {
    try {
        // Check if already registered
        const existing = await Professional.findOne({ userId: req.user.id });
        if (existing) {
            return res.status(400).json({
                success: false,
                error: 'You are already registered as a professional'
            });
        }

        const professional = await Professional.create({
            ...req.body,
            userId: req.user.id
        });

        res.status(201).json({
            success: true,
            data: professional
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Verify professional credentials
 * @route   POST /api/professionals/:id/verify
 * @access  Admin
 */
exports.verifyProfessional = async (req, res, next) => {
    try {
        const professional = await Professional.findById(req.params.id);

        if (!professional) {
            return res.status(404).json({
                success: false,
                error: 'Professional not found'
            });
        }

        // Call verification service based on verification body
        let verificationResult;
        switch (professional.verificationBody) {
            case 'EBK':
                verificationResult = await verificationService.verifyEBK(professional.registrationNumber);
                break;
            case 'BORAQS':
                verificationResult = await verificationService.verifyBORAQS(professional.registrationNumber);
                break;
            case 'NCA':
                verificationResult = await verificationService.verifyNCA(professional.registrationNumber);
                break;
            case 'ISK':
                verificationResult = await verificationService.verifyISK(professional.registrationNumber);
                break;
            default:
                return res.status(400).json({
                    success: false,
                    error: 'Invalid verification body'
                });
        }

        if (verificationResult.success) {
            professional.verified = true;
            professional.verifiedAt = Date.now();
            await professional.save();

            res.status(200).json({
                success: true,
                data: professional,
                verificationDetails: verificationResult.data
            });
        } else {
            res.status(400).json({
                success: false,
                error: verificationResult.error
            });
        }
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update professional profile
 * @route   PUT /api/professionals/:id
 * @access  Private
 */
exports.updateProfessional = async (req, res, next) => {
    try {
        let professional = await Professional.findById(req.params.id);

        if (!professional) {
            return res.status(404).json({
                success: false,
                error: 'Professional not found'
            });
        }

        // Check ownership
        if (professional.userId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to update this profile'
            });
        }

        professional = await Professional.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        // Recalculate profile completion
        professional.calculateProfileCompletion();
        await professional.save();

        res.status(200).json({
            success: true,
            data: professional
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Add review for professional
 * @route   POST /api/professionals/:id/reviews
 * @access  Private
 */
exports.addReview = async (req, res, next) => {
    try {
        const professional = await Professional.findById(req.params.id);

        if (!professional) {
            return res.status(404).json({
                success: false,
                error: 'Professional not found'
            });
        }

        const { rating, comment, projectId } = req.body;

        professional.reviews.push({
            project: projectId,
            rating,
            comment,
            reviewedBy: req.user.id
        });

        // Update average rating
        const totalRating = professional.reviews.reduce((sum, review) => sum + review.rating, 0);
        professional.rating.average = totalRating / professional.reviews.length;
        professional.rating.count = professional.reviews.length;

        await professional.save();

        res.status(200).json({
            success: true,
            data: professional
        });
    } catch (error) {
        next(error);
    }
};

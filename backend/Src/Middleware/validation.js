const { body, param, query, validationResult } = require('express-validator');

// Handle validation errors
exports.validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(err => err.msg);
        return res.status(400).json({
            success: false,
            error: errorMessages.join(', '),
            errors: errors.array()
        });
    }
    next();
};

// User registration validation
exports.registerValidation = [
    body('email')
        .isEmail().withMessage('Please provide a valid email')
        .normalizeEmail(),
    body('password')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('firstName')
        .trim()
        .notEmpty().withMessage('First name is required')
        .isLength({ max: 50 }).withMessage('First name cannot exceed 50 characters'),
    body('lastName')
        .trim()
        .notEmpty().withMessage('Last name is required')
        .isLength({ max: 50 }).withMessage('Last name cannot exceed 50 characters'),
    body('phoneNumber')
        .matches(/^(\+?254|0)[17]\d{8}$/).withMessage('Please provide a valid Kenyan phone number'),
    body('role')
        .optional()
        .isIn(['applicant', 'professional', 'county_official', 'admin'])
        .withMessage('Invalid role')
];

// Login validation
exports.loginValidation = [
    body('email')
        .isEmail().withMessage('Please provide a valid email')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required')
];

// Project creation validation
exports.createProjectValidation = [
    body('title')
        .trim()
        .notEmpty().withMessage('Project title is required')
        .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),
    body('description')
        .trim()
        .notEmpty().withMessage('Project description is required')
        .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),
    body('county')
        .notEmpty().withMessage('County is required'),
    body('projectType')
        .notEmpty().withMessage('Project type is required')
        .isIn(['residential', 'commercial', 'industrial', 'institutional', 'mixed-use'])
        .withMessage('Invalid project type'),
    body('plotNumber')
        .trim()
        .notEmpty().withMessage('Plot number is required'),
    body('estimatedCost')
        .isFloat({ min: 0 }).withMessage('Estimated cost must be a positive number'),
    body('plotSize')
        .isFloat({ min: 0 }).withMessage('Plot size must be a positive number')
];

// Project update validation
exports.updateProjectValidation = [
    body('title')
        .optional()
        .trim()
        .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),
    body('estimatedCost')
        .optional()
        .isFloat({ min: 0 }).withMessage('Estimated cost must be a positive number'),
    body('plotSize')
        .optional()
        .isFloat({ min: 0 }).withMessage('Plot size must be a positive number')
];

// Professional registration validation
exports.professionalValidation = [
    body('profession')
        .notEmpty().withMessage('Profession is required')
        .isIn(['architect', 'engineer', 'quantity_surveyor', 'land_surveyor', 'contractor'])
        .withMessage('Invalid profession'),
    body('registrationNumber')
        .trim()
        .notEmpty().withMessage('Registration number is required'),
    body('verificationBody')
        .notEmpty().withMessage('Verification body is required')
        .isIn(['EBK', 'BORAQS', 'NCA', 'ISK'])
        .withMessage('Invalid verification body'),
    body('licenseExpiry')
        .isISO8601().withMessage('Please provide a valid license expiry date'),
    body('experience.yearsOfExperience')
        .isInt({ min: 0 }).withMessage('Years of experience must be a positive number')
];

// MongoDB ObjectId validation
exports.validateObjectId = (paramName = 'id') => [
    param(paramName)
        .isMongoId().withMessage('Invalid ID format')
];

// Query pagination validation
exports.paginationValidation = [
    query('page')
        .optional()
        .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
];

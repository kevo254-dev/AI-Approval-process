const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { uploadLimiter, aiLimiter } = require('../middleware/rateLimiter');
const { uploadMultiple } = require('../middleware/upload');
const {
    createProjectValidation,
    updateProjectValidation,
    validateObjectId,
    validate,
    paginationValidation
} = require('../middleware/validation');
const {
    getProjects,
    getProject,
    createProject,
    updateProject,
    deleteProject,
    uploadDocuments,
    submitProject
} = require('../controllers/projectController');

// All routes are protected
router.use(protect);

// Get all projects (with pagination)
router.get('/', paginationValidation, validate, getProjects);

// Create new project
router.post('/', createProjectValidation, validate, createProject);

// Get single project
router.get('/:id', validateObjectId('id'), validate, getProject);

// Update project
router.put('/:id', validateObjectId('id'), updateProjectValidation, validate, updateProject);

// Delete project
router.delete('/:id', validateObjectId('id'), validate, deleteProject);

// Upload documents to project
router.post(
    '/:id/upload',
    uploadLimiter,
    validateObjectId('id'),
    validate,
    uploadMultiple('documents', 10),
    uploadDocuments
);

// Submit project for review
router.post('/:id/submit', aiLimiter, validateObjectId('id'), validate, submitProject);

module.exports = router;

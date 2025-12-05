const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    professionalValidation,
    validateObjectId,
    validate,
    paginationValidation
} = require('../middleware/validation');
const {
    getProfessionals,
    getProfessional,
    registerProfessional,
    verifyProfessional,
    updateProfessional,
    addReview
} = require('../controllers/professionalController');

// Public routes
router.get('/', paginationValidation, validate, getProfessionals);
router.get('/:id', validateObjectId('id'), validate, getProfessional);

// Protected routes
router.post('/register', protect, professionalValidation, validate, registerProfessional);
router.post('/:id/verify', protect, authorize('admin', 'county_official'), validateObjectId('id'), validate, verifyProfessional);
router.put('/:id', protect, validateObjectId('id'), validate, updateProfessional);
router.post('/:id/reviews', protect, validateObjectId('id'), validate, addReview);

module.exports = router;

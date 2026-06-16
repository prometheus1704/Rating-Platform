const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { getStores, submitRating } = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

// GET /api/stores - Authenticated users can see stores
router.get('/', authenticate, getStores);

// POST /api/stores/:id/ratings - Normal users submit/update ratings
router.post('/:id/ratings', authenticate, authorize('user'), [
  body('rating')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be a whole number between 1 and 5.'),
  validate,
], submitRating);

module.exports = router;

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { register, login, changePassword, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

const passwordRules = body('password')
  .isLength({ min: 8, max: 16 }).withMessage('Password must be 8–16 characters.')
  .matches(/[A-Z]/).withMessage('Password must include at least one uppercase letter.')
  .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/).withMessage('Password must include at least one special character.');

// POST /api/auth/register
router.post('/register', [
  body('name')
    .trim()
    .isLength({ min: 20, max: 60 }).withMessage('Name must be 20–60 characters.'),
  body('email')
    .isEmail().withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('address')
    .optional()
    .isLength({ max: 400 }).withMessage('Address must be under 400 characters.'),
  passwordRules,
  validate,
], register);

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail().withMessage('Please enter a valid email.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
  validate,
], login);

// PUT /api/auth/change-password (authenticated)
router.put('/change-password', authenticate, [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  body('newPassword')
    .isLength({ min: 8, max: 16 }).withMessage('New password must be 8–16 characters.')
    .matches(/[A-Z]/).withMessage('New password must include at least one uppercase letter.')
    .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/).withMessage('New password must include at least one special character.'),
  validate,
], changePassword);

// GET /api/auth/me
router.get('/me', authenticate, getMe);

module.exports = router;

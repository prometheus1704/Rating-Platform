const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  getDashboardStats,
  getUsers,
  getUserById,
  createUser,
  getStores,
  createStore,
  getStoreOwners,
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

// All admin routes require authentication + admin role
router.use(authenticate, authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Users
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/users', [
  body('name').trim().isLength({ min: 20, max: 60 }).withMessage('Name must be 20–60 characters.'),
  body('email').isEmail().withMessage('Valid email required.').normalizeEmail(),
  body('address').optional().isLength({ max: 400 }).withMessage('Address max 400 characters.'),
  body('password')
    .isLength({ min: 8, max: 16 }).withMessage('Password must be 8–16 characters.')
    .matches(/[A-Z]/).withMessage('Must include one uppercase letter.')
    .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/).withMessage('Must include one special character.'),
  body('role').isIn(['admin', 'user', 'store_owner']).withMessage('Role must be admin, user, or store_owner.'),
  validate,
], createUser);

// Stores
router.get('/stores', getStores);
router.post('/stores', [
  body('name').trim().isLength({ min: 20, max: 60 }).withMessage('Store name must be 20–60 characters.'),
  body('email').isEmail().withMessage('Valid email required.').normalizeEmail(),
  body('address').optional().isLength({ max: 400 }).withMessage('Address max 400 characters.'),
  validate,
], createStore);

router.get('/store-owners', getStoreOwners);

module.exports = router;

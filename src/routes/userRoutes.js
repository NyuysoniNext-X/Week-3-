const express = require('express');
const router = express.Router();
const { userController } = require('../controllers');
const { userValidators } = require('../validators');
const { validate, authenticate, authorize } = require('../middleware');

// Public auth routes
router.post('/register', userValidators.register, validate, userController.register);
router.post('/login', userValidators.login, validate, userController.login);
router.post('/refresh-token', userController.refreshToken);
router.post('/forgot-password', userValidators.forgotPassword, validate, userController.forgotPassword);
router.post('/reset-password', userValidators.resetPassword, validate, userController.resetPassword);

// Protected user routes
router.use(authenticate);

router.get('/profile', userController.getProfile);
router.put('/profile', userValidators.updateProfile, validate, userController.updateProfile);
router.put('/change-password', userValidators.changePassword, validate, userController.changePassword);
router.get('/orders', userValidators.list, validate, userController.getOrderHistory);
router.get('/addresses', userController.getAddresses);
router.post('/addresses', userValidators.updateProfile, validate, userController.addAddress);
router.put('/addresses/:addressId', userValidators.updateProfile, validate, userController.updateAddress);
router.delete('/addresses/:addressId', userController.deleteAddress);

// Admin routes
router.get('/', authenticate, authorize('admin'), userValidators.list, validate, userController.getAllUsers);
router.get('/:id', authenticate, authorize('admin'), userValidators.getById, validate, userController.getUserById);
router.put('/:id', authenticate, authorize('admin'), userValidators.getById, validate, userValidators.updateProfile, validate, userController.updateUser);
router.delete('/:id', authenticate, authorize('admin'), userValidators.getById, validate, userController.deleteUser);

module.exports = router;
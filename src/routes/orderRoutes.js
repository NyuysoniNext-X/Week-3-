const express = require('express');
const router = express.Router();
const { orderController } = require('../controllers');
const { orderValidators } = require('../validators');
const { validate, authenticate, authorize } = require('../middleware');

// All order routes require authentication
router.use(authenticate);

// User routes
router.post('/', orderValidators.create, validate, orderController.createOrder);
router.get('/', orderValidators.list, validate, orderController.getMyOrders);
router.get('/:id', orderValidators.getById, validate, orderController.getOrderById);
router.post('/:id/cancel', orderValidators.getById, validate, orderController.cancelOrder);

// Admin routes
router.get('/admin/all', authenticate, authorize('admin'), orderValidators.list, validate, orderController.getAllOrders);
router.get('/admin/stats', authenticate, authorize('admin'), orderController.getOrderStats);
router.get('/admin/:id', authenticate, authorize('admin'), orderValidators.getById, validate, orderController.getOrderByIdAdmin);
router.patch('/admin/:id/status', authenticate, authorize('admin'), orderValidators.updateStatus, validate, orderController.updateOrderStatus);
router.patch('/admin/:id/payment', authenticate, authorize('admin'), orderValidators.getById, validate, orderController.updatePaymentStatus);

module.exports = router;
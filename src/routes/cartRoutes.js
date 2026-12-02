const express = require('express');
const router = express.Router();
const { cartController } = require('../controllers');
const { cartValidators } = require('../validators');
const { validate, authenticate } = require('../middleware');

// All cart routes require authentication
router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/items', cartValidators.addItem, validate, cartController.addToCart);
router.put('/items/:productId', cartValidators.updateItem, validate, cartController.updateCartItem);
router.delete('/items/:productId', cartValidators.removeItem, validate, cartController.removeFromCart);
router.delete('/', cartController.clearCart);
router.post('/sync', cartController.syncCart);

module.exports = router;
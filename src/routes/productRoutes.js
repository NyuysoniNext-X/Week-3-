const express = require('express');
const router = express.Router();
const { productController } = require('../controllers');
const { productValidators } = require('../validators');
const { validate, authenticate, authorize } = require('../middleware');

// Public routes
router.get('/', productValidators.list, validate, productController.getProducts);
router.get('/featured', productController.getFeaturedProducts);
router.get('/new-arrivals', productController.getNewArrivals);
router.get('/categories', productController.getCategories);
router.get('/brands', productController.getBrands);
router.get('/:id', productValidators.getById, validate, productController.getProductById);
router.get('/slug/:slug', productValidators.getBySlug, validate, productController.getProductBySlug);
router.get('/:id/related', productValidators.getById, validate, productController.getRelatedProducts);

// Admin routes
router.post('/', authenticate, authorize('admin'), productValidators.create, validate, productController.createProduct);
router.put('/:id', authenticate, authorize('admin'), productValidators.getById, validate, productValidators.update, validate, productController.updateProduct);
router.delete('/:id', authenticate, authorize('admin'), productValidators.getById, validate, productController.deleteProduct);
router.patch('/:id/inventory', authenticate, authorize('admin'), productValidators.getById, validate, productController.updateInventory);

module.exports = router;
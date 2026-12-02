const { body, param, query } = require('express-validator');

const productValidators = {
  create: [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Product name is required')
      .isLength({ max: 100 })
      .withMessage('Product name cannot exceed 100 characters'),
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Product description is required')
      .isLength({ max: 5000 })
      .withMessage('Description cannot exceed 5000 characters'),
    body('price')
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('originalPrice')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Original price must be a positive number'),
    body('category')
      .isIn(['tote', 'crossbody', 'shoulder', 'backpack', 'clutch', 'wallet', 'travel', 'accessories'])
      .withMessage('Invalid category'),
    body('brand')
      .trim()
      .notEmpty()
      .withMessage('Brand is required'),
    body('material')
      .trim()
      .notEmpty()
      .withMessage('Material is required'),
    body('color')
      .trim()
      .notEmpty()
      .withMessage('Color is required'),
    body('inventory.quantity')
      .isInt({ min: 0 })
      .withMessage('Inventory quantity must be a non-negative integer'),
    body('inventory.lowStockThreshold')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Low stock threshold must be a non-negative integer'),
    body('inventory.trackQuantity')
      .optional()
      .isBoolean()
      .withMessage('Track quantity must be a boolean'),
    body('inventory.allowBackorder')
      .optional()
      .isBoolean()
      .withMessage('Allow backorder must be a boolean'),
    body('images')
      .optional()
      .isArray()
      .withMessage('Images must be an array'),
    body('images.*.url')
      .optional()
      .isURL()
      .withMessage('Image URL must be valid'),
    body('colors')
      .optional()
      .isArray()
      .withMessage('Colors must be an array'),
    body('colors.*.name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Color name is required'),
    body('colors.*.hex')
      .optional()
      .matches(/^#[0-9A-Fa-f]{6}$/)
      .withMessage('Color hex must be valid (e.g., #FF0000)'),
    body('dimensions.length')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Length must be a positive number'),
    body('dimensions.width')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Width must be a positive number'),
    body('dimensions.height')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Height must be a positive number'),
    body('dimensions.weight')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Weight must be a positive number'),
    body('features')
      .optional()
      .isArray()
      .withMessage('Features must be an array'),
    body('tags')
      .optional()
      .isArray()
      .withMessage('Tags must be an array'),
    body('isFeatured')
      .optional()
      .isBoolean()
      .withMessage('isFeatured must be a boolean'),
    body('isNewArrival')
      .optional()
      .isBoolean()
      .withMessage('isNewArrival must be a boolean'),
    body('seo.metaTitle')
      .optional()
      .isLength({ max: 60 })
      .withMessage('Meta title cannot exceed 60 characters'),
    body('seo.metaDescription')
      .optional()
      .isLength({ max: 160 })
      .withMessage('Meta description cannot exceed 160 characters')
  ],
  
  update: [
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Product name cannot be empty')
      .isLength({ max: 100 })
      .withMessage('Product name cannot exceed 100 characters'),
    body('description')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Product description cannot be empty')
      .isLength({ max: 5000 })
      .withMessage('Description cannot exceed 5000 characters'),
    body('price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('originalPrice')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Original price must be a positive number'),
    body('category')
      .optional()
      .isIn(['tote', 'crossbody', 'shoulder', 'backpack', 'clutch', 'wallet', 'travel', 'accessories'])
      .withMessage('Invalid category'),
    body('inventory.quantity')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Inventory quantity must be a non-negative integer'),
    body('isActive')
      .optional()
      .isBoolean()
      .withMessage('isActive must be a boolean'),
    body('isFeatured')
      .optional()
      .isBoolean()
      .withMessage('isFeatured must be a boolean'),
    body('isNewArrival')
      .optional()
      .isBoolean()
      .withMessage('isNewArrival must be a boolean')
  ],
  
  getById: [
    param('id')
      .isMongoId()
      .withMessage('Invalid product ID')
  ],
  
  getBySlug: [
    param('slug')
      .trim()
      .notEmpty()
      .withMessage('Product slug is required')
  ],
  
  list: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('category')
      .optional()
      .isIn(['tote', 'crossbody', 'shoulder', 'backpack', 'clutch', 'wallet', 'travel', 'accessories'])
      .withMessage('Invalid category'),
    query('minPrice')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Min price must be a positive number'),
    query('maxPrice')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Max price must be a positive number'),
    query('sort')
      .optional()
      .isIn(['createdAt', '-createdAt', 'price', '-price', 'name', '-name', 'ratings.average', '-ratings.average'])
      .withMessage('Invalid sort option'),
    query('search')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Search query must be between 1 and 100 characters'),
    query('brand')
      .optional()
      .trim(),
    query('color')
      .optional()
      .trim(),
    query('isFeatured')
      .optional()
      .isBoolean()
      .withMessage('isFeatured must be a boolean'),
    query('isNewArrival')
      .optional()
      .isBoolean()
      .withMessage('isNewArrival must be a boolean')
  ]
};

module.exports = productValidators;
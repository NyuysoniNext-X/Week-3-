const { body, param } = require('express-validator');

const cartValidators = {
  addItem: [
    body('productId')
      .isMongoId()
      .withMessage('Valid product ID is required'),
    body('quantity')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Quantity must be at least 1'),
    body('selectedColor')
      .optional()
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage('Color must be between 1 and 50 characters')
  ],
  
  updateItem: [
    param('productId')
      .isMongoId()
      .withMessage('Valid product ID is required'),
    body('quantity')
      .isInt({ min: 1 })
      .withMessage('Quantity must be at least 1'),
    body('selectedColor')
      .optional()
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage('Color must be between 1 and 50 characters')
  ],
  
  removeItem: [
    param('productId')
      .isMongoId()
      .withMessage('Valid product ID is required'),
    body('selectedColor')
      .optional()
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage('Color must be between 1 and 50 characters')
  ]
};

const orderValidators = {
  create: [
    body('shippingAddress.firstName')
      .trim()
      .notEmpty()
      .withMessage('First name is required')
      .isLength({ max: 50 })
      .withMessage('First name cannot exceed 50 characters'),
    body('shippingAddress.lastName')
      .trim()
      .notEmpty()
      .withMessage('Last name is required')
      .isLength({ max: 50 })
      .withMessage('Last name cannot exceed 50 characters'),
    body('shippingAddress.street')
      .trim()
      .notEmpty()
      .withMessage('Street address is required')
      .isLength({ max: 200 })
      .withMessage('Street address cannot exceed 200 characters'),
    body('shippingAddress.city')
      .trim()
      .notEmpty()
      .withMessage('City is required')
      .isLength({ max: 100 })
      .withMessage('City cannot exceed 100 characters'),
    body('shippingAddress.state')
      .trim()
      .notEmpty()
      .withMessage('State is required')
      .isLength({ max: 100 })
      .withMessage('State cannot exceed 100 characters'),
    body('shippingAddress.postalCode')
      .trim()
      .notEmpty()
      .withMessage('Postal code is required')
      .isLength({ max: 20 })
      .withMessage('Postal code cannot exceed 20 characters'),
    body('shippingAddress.country')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Country cannot exceed 100 characters'),
    body('shippingAddress.phone')
      .optional()
      .trim()
      .matches(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/)
      .withMessage('Please provide a valid phone number'),
    body('billingAddress')
      .optional()
      .isObject()
      .withMessage('Billing address must be an object'),
    body('paymentMethod')
      .isIn(['credit_card', 'debit_card', 'paypal', 'apple_pay', 'google_pay', 'bank_transfer'])
      .withMessage('Invalid payment method'),
    body('shippingMethod')
      .optional()
      .isIn(['standard', 'express', 'overnight', 'pickup'])
      .withMessage('Invalid shipping method'),
    body('notes.customer')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Notes cannot exceed 1000 characters')
  ],
  
  getById: [
    param('id')
      .isMongoId()
      .withMessage('Invalid order ID')
  ],
  
  updateStatus: [
    param('id')
      .isMongoId()
      .withMessage('Invalid order ID'),
    body('status')
      .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded', 'returned'])
      .withMessage('Invalid status'),
    body('trackingNumber')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Tracking number cannot exceed 100 characters'),
    body('trackingUrl')
      .optional()
      .trim()
      .isURL()
      .withMessage('Tracking URL must be valid'),
    body('notes.admin')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Admin notes cannot exceed 1000 characters')
  ],
  
  list: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    query('status')
      .optional()
      .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded', 'returned'])
      .withMessage('Invalid status'),
    query('paymentStatus')
      .optional()
      .isIn(['pending', 'paid', 'failed', 'refunded', 'partially_refunded'])
      .withMessage('Invalid payment status')
  ]
};

module.exports = {
  cartValidators,
  orderValidators
};
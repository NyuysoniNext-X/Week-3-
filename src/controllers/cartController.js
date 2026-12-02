const { Cart } = require('../models');
const { AppError } = require('../middleware');

const cartController = {
  // Get user's cart
  getCart: async (req, res, next) => {
    try {
      let cart = await Cart.findOne({ user: req.user._id })
        .populate('items.product', 'name slug price originalPrice images brand color material inventory.quantity inventory.allowBackorder inventory.trackQuantity')
        .lean();
      
      if (!cart) {
        cart = await Cart.create({ user: req.user._id, items: [] });
      }
      
      // Calculate totals
      const subtotal = cart.items.reduce((sum, item) => sum + (item.priceAtAdd * item.quantity), 0);
      const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
      
      // Check availability for each item
      const itemsWithAvailability = cart.items.map(item => {
        const product = item.product;
        let available = true;
        let maxQuantity = item.quantity;
        
        if (product && product.inventory.trackQuantity && !product.inventory.allowBackorder) {
          const availableQty = product.inventory.quantity - (product.inventory.reserved || 0);
          available = availableQty >= item.quantity;
          maxQuantity = Math.max(0, availableQty);
        }
        
        return {
          ...item,
          product: product ? {
            _id: product._id,
            name: product.name,
            slug: product.slug,
            price: product.price,
            originalPrice: product.originalPrice,
            images: product.images,
            brand: product.brand,
            color: product.color,
            material: product.material,
            inStock: product.inventory.trackQuantity ? (product.inventory.quantity - (product.inventory.reserved || 0)) > 0 : true,
            availableQuantity: product.inventory.trackQuantity ? Math.max(0, product.inventory.quantity - (product.inventory.reserved || 0)) : null
          } : null,
          available,
          maxQuantity,
          lineTotal: item.priceAtAdd * item.quantity
        };
      });
      
      res.json({
        success: true,
        data: {
          items: itemsWithAvailability,
          subtotal,
          totalItems,
          itemCount: cart.items.length,
          updatedAt: cart.updatedAt
        }
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Add item to cart
  addToCart: async (req, res, next) => {
    try {
      const { productId, quantity = 1, selectedColor } = req.body;
      
      let cart = await Cart.findOne({ user: req.user._id });
      
      if (!cart) {
        cart = await Cart.create({ user: req.user._id, items: [] });
      }
      
      await cart.addItem(productId, quantity, selectedColor);
      
      // Return updated cart
      const updatedCart = await Cart.findOne({ user: req.user._id })
        .populate('items.product', 'name slug price originalPrice images brand color material inventory.quantity inventory.allowBackorder inventory.trackQuantity')
        .lean();
      
      const subtotal = updatedCart.items.reduce((sum, item) => sum + (item.priceAtAdd * item.quantity), 0);
      const totalItems = updatedCart.items.reduce((sum, item) => sum + item.quantity, 0);
      
      res.status(201).json({
        success: true,
        data: {
          items: updatedCart.items,
          subtotal,
          totalItems,
          itemCount: updatedCart.items.length
        },
        message: 'Item added to cart'
      });
    } catch (error) {
      if (error.message.includes('available') || error.message.includes('not found')) {
        return next(new AppError(error.message, 400));
      }
      next(error);
    }
  },
  
  // Update item quantity
  updateCartItem: async (req, res, next) => {
    try {
      const { productId } = req.params;
      const { quantity, selectedColor } = req.body;
      
      const cart = await Cart.findOne({ user: req.user._id });
      
      if (!cart) {
        return next(new AppError('Cart not found', 404));
      }
      
      await cart.updateItemQuantity(productId, quantity, selectedColor);
      
      const updatedCart = await Cart.findOne({ user: req.user._id })
        .populate('items.product', 'name slug price originalPrice images brand color material inventory.quantity inventory.allowBackorder inventory.trackQuantity')
        .lean();
      
      const subtotal = updatedCart.items.reduce((sum, item) => sum + (item.priceAtAdd * item.quantity), 0);
      const totalItems = updatedCart.items.reduce((sum, item) => sum + item.quantity, 0);
      
      res.json({
        success: true,
        data: {
          items: updatedCart.items,
          subtotal,
          totalItems,
          itemCount: updatedCart.items.length
        },
        message: 'Cart updated'
      });
    } catch (error) {
      if (error.message.includes('available') || error.message.includes('not found')) {
        return next(new AppError(error.message, 400));
      }
      next(error);
    }
  },
  
  // Remove item from cart
  removeFromCart: async (req, res, next) => {
    try {
      const { productId } = req.params;
      const { selectedColor } = req.body;
      
      const cart = await Cart.findOne({ user: req.user._id });
      
      if (!cart) {
        return next(new AppError('Cart not found', 404));
      }
      
      await cart.removeItem(productId, selectedColor);
      
      const updatedCart = await Cart.findOne({ user: req.user._id })
        .populate('items.product', 'name slug price originalPrice images brand color material inventory.quantity inventory.allowBackorder inventory.trackQuantity')
        .lean();
      
      const subtotal = updatedCart.items.reduce((sum, item) => sum + (item.priceAtAdd * item.quantity), 0);
      const totalItems = updatedCart.items.reduce((sum, item) => sum + item.quantity, 0);
      
      res.json({
        success: true,
        data: {
          items: updatedCart.items,
          subtotal,
          totalItems,
          itemCount: updatedCart.items.length
        },
        message: 'Item removed from cart'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Clear cart
  clearCart: async (req, res, next) => {
    try {
      const cart = await Cart.findOne({ user: req.user._id });
      
      if (!cart) {
        return res.json({
          success: true,
          data: { items: [], subtotal: 0, totalItems: 0, itemCount: 0 },
          message: 'Cart is already empty'
        });
      }
      
      await cart.clear();
      
      res.json({
        success: true,
        data: { items: [], subtotal: 0, totalItems: 0, itemCount: 0 },
        message: 'Cart cleared'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Sync cart with current prices and availability
  syncCart: async (req, res, next) => {
    try {
      const cart = await Cart.findOne({ user: req.user._id });
      
      if (!cart) {
        return res.json({
          success: true,
          data: { items: [], subtotal: 0, totalItems: 0, itemCount: 0 },
          message: 'Cart synced'
        });
      }
      
      await cart.syncWithProducts();
      
      const updatedCart = await Cart.findOne({ user: req.user._id })
        .populate('items.product', 'name slug price originalPrice images brand color material inventory.quantity inventory.allowBackorder inventory.trackQuantity')
        .lean();
      
      const subtotal = updatedCart.items.reduce((sum, item) => sum + (item.priceAtAdd * item.quantity), 0);
      const totalItems = updatedCart.items.reduce((sum, item) => sum + item.quantity, 0);
      
      res.json({
        success: true,
        data: {
          items: updatedCart.items,
          subtotal,
          totalItems,
          itemCount: updatedCart.items.length
        },
        message: 'Cart synced with latest prices and availability'
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = cartController;
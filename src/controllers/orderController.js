const { Order, Cart, Product, User } = require('../models');
const { AppError } = require('../middleware');

const orderController = {
  // Create order from cart
  createOrder: async (req, res, next) => {
    try {
      const {
        shippingAddress,
        billingAddress,
        paymentMethod,
        shippingMethod = 'standard',
        notes
      } = req.body;
      
      // Get user's cart
      const cart = await Cart.findOne({ user: req.user._id })
        .populate('items.product');
      
      if (!cart || cart.items.length === 0) {
        return next(new AppError('Cart is empty', 400));
      }
      
      // Verify inventory and build order items
      const orderItems = [];
      let subtotal = 0;
      
      for (const cartItem of cart.items) {
        const product = cartItem.product;
        
        if (!product || !product.isActive) {
          return next(new AppError(`Product "${cartItem.product?.name || 'Unknown'}" is no longer available`, 400));
        }
        
        // Check inventory
        if (product.inventory.trackQuantity && !product.inventory.allowBackorder) {
          const available = product.inventory.quantity - (product.inventory.reserved || 0);
          if (available < cartItem.quantity) {
            return next(new AppError(`Only ${available} units of "${product.name}" available`, 400));
          }
        }
        
        // Use current product price
        const price = product.price;
        const total = price * cartItem.quantity;
        
        orderItems.push({
          product: product._id,
          productSnapshot: {
            name: product.name,
            slug: product.slug,
            brand: product.brand,
            images: product.images,
            color: cartItem.selectedColor || product.color,
            material: product.material
          },
          quantity: cartItem.quantity,
          price,
          total
        });
        
        subtotal += total;
        
        // Reserve inventory
        if (product.inventory.trackQuantity) {
          product.inventory.reserved = (product.inventory.reserved || 0) + cartItem.quantity;
          await product.save();
        }
      }
      
      // Calculate shipping (simplified - in real app would be based on address, weight, etc.)
      const shippingRates = {
        standard: 9.99,
        express: 19.99,
        overnight: 39.99,
        pickup: 0
      };
      const shipping = shippingRates[shippingMethod] || 9.99;
      
      // Calculate tax (simplified - 8% tax)
      const tax = subtotal * 0.08;
      
      const total = subtotal + tax + shipping;
      
      // Use shipping address as billing if not provided
      const finalBillingAddress = billingAddress || shippingAddress;
      
      // Create order
      const order = await Order.create({
        user: req.user._id,
        items: orderItems,
        shippingAddress,
        billingAddress: finalBillingAddress,
        subtotal,
        tax,
        shipping,
        total,
        paymentMethod,
        shippingMethod,
        notes: { customer: notes?.customer }
      });
      
      // Clear cart
      await cart.clear();
      
      // Populate order for response
      const populatedOrder = await Order.findById(order._id)
        .populate('items.product', 'name slug images brand')
        .lean();
      
      res.status(201).json({
        success: true,
        data: populatedOrder,
        message: 'Order created successfully'
      });
    } catch (error) {
      // If order creation fails, release any reserved inventory
      // (In production, use transactions for atomicity)
      next(error);
    }
  },
  
  // Get user's orders
  getMyOrders: async (req, res, next) => {
    try {
      const { page = 1, limit = 10, status } = req.query;
      
      const filter = { user: req.user._id };
      if (status) filter.status = status;
      
      const skip = (Number(page) - 1) * Number(limit);
      const limitNum = Number(limit);
      
      const [orders, total] = await Promise.all([
        Order.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum)
          .populate('items.product', 'name slug images brand')
          .lean(),
        Order.countDocuments(filter)
      ]);
      
      res.json({
        success: true,
        data: orders,
        pagination: {
          page: Number(page),
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Get single order
  getOrderById: async (req, res, next) => {
    try {
      const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
        .populate('items.product', 'name slug images brand color material')
        .lean();
      
      if (!order) {
        return next(new AppError('Order not found', 404));
      }
      
      res.json({
        success: true,
        data: order
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Cancel order
  cancelOrder: async (req, res, next) => {
    try {
      const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
      
      if (!order) {
        return next(new AppError('Order not found', 404));
      }
      
      if (!order.canCancel) {
        return next(new AppError('Order cannot be cancelled at this stage', 400));
      }
      
      // Release reserved inventory
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (product && product.inventory.trackQuantity) {
          product.inventory.reserved = Math.max(0, (product.inventory.reserved || 0) - item.quantity);
          await product.save();
        }
      }
      
      await order.updateStatus('cancelled');
      
      res.json({
        success: true,
        data: order,
        message: 'Order cancelled successfully'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Admin: Get all orders
  getAllOrders: async (req, res, next) => {
    try {
      const { page = 1, limit = 20, status, paymentStatus, userId } = req.query;
      
      const filter = {};
      if (status) filter.status = status;
      if (paymentStatus) filter.paymentStatus = paymentStatus;
      if (userId) filter.user = userId;
      
      const skip = (Number(page) - 1) * Number(limit);
      const limitNum = Number(limit);
      
      const [orders, total] = await Promise.all([
        Order.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum)
          .populate('user', 'email firstName lastName')
          .populate('items.product', 'name slug')
          .lean(),
        Order.countDocuments(filter)
      ]);
      
      res.json({
        success: true,
        data: orders,
        pagination: {
          page: Number(page),
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Admin: Get order by ID
  getOrderByIdAdmin: async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id)
        .populate('user', 'email firstName lastName phone addresses')
        .populate('items.product', 'name slug images brand')
        .lean();
      
      if (!order) {
        return next(new AppError('Order not found', 404));
      }
      
      res.json({
        success: true,
        data: order
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Admin: Update order status
  updateOrderStatus: async (req, res, next) => {
    try {
      const { status, trackingNumber, trackingUrl, notes } = req.body;
      
      const order = await Order.findById(req.params.id);
      
      if (!order) {
        return next(new AppError('Order not found', 404));
      }
      
      // If marking as shipped, reduce reserved and increase sold
      if (status === 'shipped' && order.status !== 'shipped') {
        for (const item of order.items) {
          const product = await Product.findById(item.product);
          if (product && product.inventory.trackQuantity) {
            product.inventory.reserved = Math.max(0, (product.inventory.reserved || 0) - item.quantity);
            product.inventory.quantity = Math.max(0, product.inventory.quantity - item.quantity);
            await product.save();
          }
        }
      }
      
      // If cancelling, release reserved inventory
      if (status === 'cancelled' && order.status !== 'cancelled') {
        for (const item of order.items) {
          const product = await Product.findById(item.product);
          if (product && product.inventory.trackQuantity) {
            product.inventory.reserved = Math.max(0, (product.inventory.reserved || 0) - item.quantity);
            await product.save();
          }
        }
      }
      
      order.status = status;
      if (trackingNumber) order.trackingNumber = trackingNumber;
      if (trackingUrl) order.trackingUrl = trackingUrl;
      if (notes?.admin) order.notes.admin = notes.admin;
      
      const statusTimestamps = {
        shipped: 'shippedAt',
        delivered: 'deliveredAt',
        cancelled: 'cancelledAt',
        refunded: 'refundedAt'
      };
      
      if (statusTimestamps[status]) {
        order[statusTimestamps[status]] = new Date();
      }
      
      await order.save();
      
      const updatedOrder = await Order.findById(order._id)
        .populate('user', 'email firstName lastName')
        .populate('items.product', 'name slug')
        .lean();
      
      res.json({
        success: true,
        data: updatedOrder,
        message: 'Order status updated'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Admin: Update payment status
  updatePaymentStatus: async (req, res, next) => {
    try {
      const { paymentStatus, paymentDetails } = req.body;
      
      const order = await Order.findById(req.params.id);
      
      if (!order) {
        return next(new AppError('Order not found', 404));
      }
      
      order.paymentStatus = paymentStatus;
      if (paymentDetails) order.paymentDetails = { ...order.paymentDetails, ...paymentDetails };
      
      // If paid and was pending, confirm order
      if (paymentStatus === 'paid' && order.status === 'pending') {
        order.status = 'confirmed';
      }
      
      await order.save();
      
      res.json({
        success: true,
        data: order,
        message: 'Payment status updated'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Get order statistics
  getOrderStats: async (req, res, next) => {
    try {
      const stats = await Order.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalRevenue: { $sum: '$total' }
          }
        }
      ]);
      
      const paymentStats = await Order.aggregate([
        {
          $group: {
            _id: '$paymentStatus',
            count: { $sum: 1 }
          }
        }
      ]);
      
      const recentOrders = await Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('user', 'email firstName lastName')
        .lean();
      
      res.json({
        success: true,
        data: {
          byStatus: stats,
          byPaymentStatus: paymentStats,
          recentOrders
        }
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = orderController;
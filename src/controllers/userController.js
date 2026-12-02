const { User } = require('../models');
const { Order, Cart } = require('../models');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { AppError } = require('../middleware');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId, type: 'refresh' }, config.jwt.secret, {
    expiresIn: config.jwt.refreshExpiresIn
  });
};

const userController = {
  // Register new user
  register: async (req, res, next) => {
    try {
      const { email, password, firstName, lastName, phone } = req.body;
      
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return next(new AppError('Email already registered', 400));
      }
      
      // Create user
      const user = await User.create({
        email,
        password,
        firstName,
        lastName,
        phone
      });
      
      // Generate tokens
      const token = generateToken(user._id);
      const refreshToken = generateRefreshToken(user._id);
      
      // Remove password from response
      user.password = undefined;
      
      res.status(201).json({
        success: true,
        data: {
          user,
          token,
          refreshToken
        },
        message: 'Registration successful'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Login user
  login: async (req, res, next) => {
    try {
      const { email, password } = req.body;
      
      // Find user with password
      const user = await User.findOne({ email }).select('+password');
      
      if (!user) {
        return next(new AppError('Invalid email or password', 401));
      }
      
      // Check password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return next(new AppError('Invalid email or password', 401));
      }
      
      if (!user.isActive) {
        return next(new AppError('Account is deactivated. Please contact support.', 401));
      }
      
      // Update last login
      user.lastLogin = new Date();
      await user.save({ validateBeforeSave: false });
      
      // Generate tokens
      const token = generateToken(user._id);
      const refreshToken = generateRefreshToken(user._id);
      
      // Remove password from response
      user.password = undefined;
      
      res.json({
        success: true,
        data: {
          user,
          token,
          refreshToken
        },
        message: 'Login successful'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Refresh access token
  refreshToken: async (req, res, next) => {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return next(new AppError('Refresh token is required', 400));
      }
      
      const decoded = jwt.verify(refreshToken, config.jwt.secret);
      
      if (decoded.type !== 'refresh') {
        return next(new AppError('Invalid token type', 401));
      }
      
      const user = await User.findById(decoded.id);
      
      if (!user || !user.isActive) {
        return next(new AppError('User not found or inactive', 401));
      }
      
      const token = generateToken(user._id);
      const newRefreshToken = generateRefreshToken(user._id);
      
      res.json({
        success: true,
        data: {
          token,
          refreshToken: newRefreshToken
        }
      });
    } catch (error) {
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        return next(new AppError('Invalid or expired refresh token', 401));
      }
      next(error);
    }
  },
  
  // Get current user profile
  getProfile: async (req, res, next) => {
    try {
      const user = await User.findById(req.user._id).lean();
      
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Update user profile
  updateProfile: async (req, res, next) => {
    try {
      const { firstName, lastName, phone, addresses } = req.body;
      
      const user = await User.findByIdAndUpdate(
        req.user._id,
        { firstName, lastName, phone, addresses },
        { new: true, runValidators: true }
      );
      
      res.json({
        success: true,
        data: user,
        message: 'Profile updated successfully'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Change password
  changePassword: async (req, res, next) => {
    try {
      const { currentPassword, newPassword } = req.body;
      
      const user = await User.findById(req.user._id).select('+password');
      
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return next(new AppError('Current password is incorrect', 400));
      }
      
      user.password = newPassword;
      await user.save();
      
      res.json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Get user's order history
  getOrderHistory: async (req, res, next) => {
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
  
  // Get user's addresses
  getAddresses: async (req, res, next) => {
    try {
      const user = await User.findById(req.user._id).select('addresses').lean();
      
      res.json({
        success: true,
        data: user.addresses || []
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Add address
  addAddress: async (req, res, next) => {
    try {
      const user = await User.findById(req.user._id);
      
      // If this is the first address or marked as default, make it default
      const isFirstAddress = user.addresses.length === 0;
      const addressData = {
        ...req.body,
        isDefault: req.body.isDefault || isFirstAddress
      };
      
      // If setting as default, unset other defaults
      if (addressData.isDefault) {
        user.addresses.forEach(addr => addr.isDefault = false);
      }
      
      user.addresses.push(addressData);
      await user.save();
      
      res.status(201).json({
        success: true,
        data: user.addresses,
        message: 'Address added successfully'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Update address
  updateAddress: async (req, res, next) => {
    try {
      const { addressId } = req.params;
      const user = await User.findById(req.user._id);
      
      const addressIndex = user.addresses.findIndex(
        addr => addr._id.toString() === addressId
      );
      
      if (addressIndex === -1) {
        return next(new AppError('Address not found', 404));
      }
      
      // If setting as default, unset other defaults
      if (req.body.isDefault) {
        user.addresses.forEach(addr => addr.isDefault = false);
      }
      
      user.addresses[addressIndex] = {
        ...user.addresses[addressIndex].toObject(),
        ...req.body
      };
      
      await user.save();
      
      res.json({
        success: true,
        data: user.addresses,
        message: 'Address updated successfully'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Delete address
  deleteAddress: async (req, res, next) => {
    try {
      const { addressId } = req.params;
      const user = await User.findById(req.user._id);
      
      const addressIndex = user.addresses.findIndex(
        addr => addr._id.toString() === addressId
      );
      
      if (addressIndex === -1) {
        return next(new AppError('Address not found', 404));
      }
      
      const wasDefault = user.addresses[addressIndex].isDefault;
      user.addresses.splice(addressIndex, 1);
      
      // If deleted was default, make first address default
      if (wasDefault && user.addresses.length > 0) {
        user.addresses[0].isDefault = true;
      }
      
      await user.save();
      
      res.json({
        success: true,
        data: user.addresses,
        message: 'Address deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Admin: Get all users
  getAllUsers: async (req, res, next) => {
    try {
      const { page = 1, limit = 20, role, isActive } = req.query;
      
      const filter = {};
      if (role) filter.role = role;
      if (isActive !== undefined) filter.isActive = isActive === 'true';
      
      const skip = (Number(page) - 1) * Number(limit);
      const limitNum = Number(limit);
      
      const [users, total] = await Promise.all([
        User.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum)
          .lean(),
        User.countDocuments(filter)
      ]);
      
      res.json({
        success: true,
        data: users,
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
  
  // Admin: Get user by ID
  getUserById: async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id).lean();
      
      if (!user) {
        return next(new AppError('User not found', 404));
      }
      
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Admin: Update user
  updateUser: async (req, res, next) => {
    try {
      const { role, isActive, ...updateData } = req.body;
      
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { ...updateData, role, isActive },
        { new: true, runValidators: true }
      ).lean();
      
      if (!user) {
        return next(new AppError('User not found', 404));
      }
      
      res.json({
        success: true,
        data: user,
        message: 'User updated successfully'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Admin: Delete user
  deleteUser: async (req, res, next) => {
    try {
      const user = await User.findByIdAndDelete(req.params.id);
      
      if (!user) {
        return next(new AppError('User not found', 404));
      }
      
      // Also delete associated cart
      await Cart.deleteOne({ user: req.params.id });
      
      res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = userController;
const { Product } = require('../models');
const { AppError } = require('../middleware');

const productController = {
  // Get all products with filtering, sorting, pagination
  getProducts: async (req, res, next) => {
    try {
      const {
        page = 1,
        limit = 12,
        category,
        minPrice,
        maxPrice,
        sort = '-createdAt',
        search,
        brand,
        color,
        isFeatured,
        isNewArrival
      } = req.query;
      
      const filter = { isActive: true };
      
      if (category) filter.category = category;
      if (brand) filter.brand = { $regex: new RegExp(brand, 'i') };
      if (color) filter.color = { $regex: new RegExp(color, 'i') };
      if (isFeatured !== undefined) filter.isFeatured = isFeatured === 'true';
      if (isNewArrival !== undefined) filter.isNewArrival = isNewArrival === 'true';
      if (minPrice || maxPrice) {
        filter.price = {};
        if (minPrice) filter.price.$gte = Number(minPrice);
        if (maxPrice) filter.price.$lte = Number(maxPrice);
      }
      
      const skip = (Number(page) - 1) * Number(limit);
      const limitNum = Number(limit);
      
      let query = Product.find(filter).sort(sort).skip(skip).limit(limitNum);
      
      if (search) {
        query = Product.find(
          { ...filter, $text: { $search: search } },
          { score: { $meta: 'textScore' } }
        ).sort({ score: { $meta: 'textScore' }, ...sort });
      }
      
      const [products, total] = await Promise.all([
        query.lean(),
        Product.countDocuments(filter)
      ]);
      
      res.json({
        success: true,
        data: products,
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
  
  // Get single product by ID
  getProductById: async (req, res, next) => {
    try {
      const product = await Product.findById(req.params.id).lean();
      
      if (!product) {
        return next(new AppError('Product not found', 404));
      }
      
      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Get single product by slug
  getProductBySlug: async (req, res, next) => {
    try {
      const product = await Product.findOne({ slug: req.params.slug, isActive: true }).lean();
      
      if (!product) {
        return next(new AppError('Product not found', 404));
      }
      
      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Get featured products
  getFeaturedProducts: async (req, res, next) => {
    try {
      const limit = Number(req.query.limit) || 8;
      const products = await Product.getFeatured(limit).lean();
      
      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Get new arrivals
  getNewArrivals: async (req, res, next) => {
    try {
      const limit = Number(req.query.limit) || 8;
      const products = await Product.getNewArrivals(limit).lean();
      
      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Get related products
  getRelatedProducts: async (req, res, next) => {
    try {
      const product = await Product.findById(req.params.id);
      
      if (!product) {
        return next(new AppError('Product not found', 404));
      }
      
      const related = await Product.find({
        _id: { $ne: product._id },
        category: product.category,
        isActive: true
      })
        .limit(4)
        .lean();
      
      res.json({
        success: true,
        data: related
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Get categories with counts
  getCategories: async (req, res, next) => {
    try {
      const categories = await Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            minPrice: { $min: '$price' },
            maxPrice: { $max: '$price' }
          }
        },
        { $sort: { count: -1 } }
      ]);
      
      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Get brands with counts
  getBrands: async (req, res, next) => {
    try {
      const brands = await Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: '$brand',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]);
      
      res.json({
        success: true,
        data: brands
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Create product (admin)
  createProduct: async (req, res, next) => {
    try {
      const product = await Product.create(req.body);
      
      res.status(201).json({
        success: true,
        data: product,
        message: 'Product created successfully'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Update product (admin)
  updateProduct: async (req, res, next) => {
    try {
      const product = await Product.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      
      if (!product) {
        return next(new AppError('Product not found', 404));
      }
      
      res.json({
        success: true,
        data: product,
        message: 'Product updated successfully'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Delete product (admin)
  deleteProduct: async (req, res, next) => {
    try {
      const product = await Product.findByIdAndDelete(req.params.id);
      
      if (!product) {
        return next(new AppError('Product not found', 404));
      }
      
      res.json({
        success: true,
        message: 'Product deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },
  
  // Update inventory (admin)
  updateInventory: async (req, res, next) => {
    try {
      const { quantity, reserved, lowStockThreshold, trackQuantity, allowBackorder } = req.body;
      
      const product = await Product.findByIdAndUpdate(
        req.params.id,
        {
          'inventory.quantity': quantity,
          'inventory.reserved': reserved,
          'inventory.lowStockThreshold': lowStockThreshold,
          'inventory.trackQuantity': trackQuantity,
          'inventory.allowBackorder': allowBackorder
        },
        { new: true, runValidators: true }
      );
      
      if (!product) {
        return next(new AppError('Product not found', 404));
      }
      
      res.json({
        success: true,
        data: product,
        message: 'Inventory updated successfully'
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = productController;
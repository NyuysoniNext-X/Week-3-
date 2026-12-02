const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
    default: 1
  },
  selectedColor: {
    type: String,
    trim: true
  },
  priceAtAdd: {
    type: Number,
    required: true,
    min: 0
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  items: [cartItemSchema],
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for total items count
cartSchema.virtual('totalItems').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

// Virtual for subtotal
cartSchema.virtual('subtotal').get(function() {
  return this.items.reduce((total, item) => total + (item.priceAtAdd * item.quantity), 0);
});

// Virtual for item count (unique products)
cartSchema.virtual('itemCount').get(function() {
  return this.items.length;
});

// Update updatedAt on item changes
cartSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Method to add item to cart
cartSchema.methods.addItem = async function(productId, quantity = 1, selectedColor = null) {
  const Product = mongoose.model('Product');
  const product = await Product.findById(productId);
  
  if (!product) {
    throw new Error('Product not found');
  }
  
  if (!product.inventory.trackQuantity && quantity > 0) {
    // Allow any quantity if not tracking
  } else if (product.availableQuantity < quantity) {
    throw new Error(`Only ${product.availableQuantity} items available`);
  }
  
  const existingItemIndex = this.items.findIndex(
    item => item.product.toString() === productId.toString() && 
            item.selectedColor === selectedColor
  );
  
  if (existingItemIndex > -1) {
    const newQuantity = this.items[existingItemIndex].quantity + quantity;
    
    if (product.inventory.trackQuantity && product.availableQuantity < newQuantity) {
      throw new Error(`Only ${product.availableQuantity} items available`);
    }
    
    this.items[existingItemIndex].quantity = newQuantity;
  } else {
    this.items.push({
      product: productId,
      quantity,
      selectedColor,
      priceAtAdd: product.price
    });
  }
  
  await this.save();
  return this;
};

// Method to update item quantity
cartSchema.methods.updateItemQuantity = async function(productId, quantity, selectedColor = null) {
  if (quantity < 1) {
    return this.removeItem(productId, selectedColor);
  }
  
  const Product = mongoose.model('Product');
  const product = await Product.findById(productId);
  
  if (!product) {
    throw new Error('Product not found');
  }
  
  if (product.inventory.trackQuantity && product.availableQuantity < quantity) {
    throw new Error(`Only ${product.availableQuantity} items available`);
  }
  
  const itemIndex = this.items.findIndex(
    item => item.product.toString() === productId.toString() && 
            item.selectedColor === selectedColor
  );
  
  if (itemIndex === -1) {
    throw new Error('Item not found in cart');
  }
  
  this.items[itemIndex].quantity = quantity;
  await this.save();
  return this;
};

// Method to remove item from cart
cartSchema.methods.removeItem = function(productId, selectedColor = null) {
  this.items = this.items.filter(
    item => !(item.product.toString() === productId.toString() && 
              item.selectedColor === selectedColor)
  );
  return this.save();
};

// Method to clear cart
cartSchema.methods.clear = function() {
  this.items = [];
  return this.save();
};

// Method to sync cart with current prices and availability
cartSchema.methods.syncWithProducts = async function() {
  const Product = mongoose.model('Product');
  const productIds = this.items.map(item => item.product);
  const products = await Product.find({ _id: { $in: productIds } });
  
  const productMap = new Map(products.map(p => [p._id.toString(), p]));
  
  this.items = this.items.filter(item => {
    const product = productMap.get(item.product.toString());
    if (!product || !product.isActive) {
      return false; // Remove items for deleted/inactive products
    }
    
    // Update price to current price
    item.priceAtAdd = product.price;
    
    // Adjust quantity if exceeds available
    if (product.inventory.trackQuantity && !product.inventory.allowBackorder) {
      if (item.quantity > product.availableQuantity) {
        item.quantity = product.availableQuantity;
      }
      if (item.quantity <= 0) {
        return false; // Remove if no stock
      }
    }
    
    return true;
  });
  
  await this.save();
  return this;
};

module.exports = mongoose.model('Cart', cartSchema);
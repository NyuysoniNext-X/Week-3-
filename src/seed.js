const mongoose = require('mongoose');
const { Product, User } = require('./models');
const config = require('./config');
const bcrypt = require('bcryptjs');

const sampleProducts = [
  {
    name: 'Classic Leather Tote',
    description: 'A timeless leather tote crafted from premium Italian leather. Perfect for work or weekend, this spacious bag features a structured silhouette, comfortable shoulder straps, and multiple interior pockets for organization. The rich tan color develops a beautiful patina over time.',
    shortDescription: 'Timeless Italian leather tote with structured silhouette',
    price: 485,
    originalPrice: 550,
    category: 'tote',
    subcategory: 'work',
    brand: 'Maison Luxe',
    material: 'Full-grain Italian leather',
    color: 'Cognac',
    colors: [
      { name: 'Cognac', hex: '#8B4513', images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800'] },
      { name: 'Black', hex: '#000000', images: ['https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800'] },
      { name: 'Tan', hex: '#D2B48C', images: ['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800'] }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800', alt: 'Classic Leather Tote - Cognac', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800', alt: 'Classic Leather Tote - Black', isPrimary: false },
      { url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800', alt: 'Classic Leather Tote - Tan', isPrimary: false }
    ],
    dimensions: { length: 14, width: 6, height: 11, weight: 2.2 },
    features: ['Premium Italian leather', 'Magnetic snap closure', 'Interior zip pocket', 'Two slip pockets', 'Protective metal feet'],
    tags: ['work', 'everyday', 'leather', 'classic'],
    inventory: { quantity: 25, reserved: 0, lowStockThreshold: 5, trackQuantity: true, allowBackorder: false },
    isActive: true,
    isFeatured: true,
    isNewArrival: true,
    sortOrder: 1,
    seo: { metaTitle: 'Classic Leather Tote - Premium Italian Leather', metaDescription: 'Shop the Classic Leather Tote crafted from premium Italian leather. Timeless design for work and weekend.', keywords: ['leather tote', 'Italian leather', 'work bag'] },
    ratings: { average: 4.8, count: 124 }
  },
  {
    name: 'Mini Crossbody Bag',
    description: 'Compact yet mighty, this mini crossbody holds all your essentials without the bulk. Crafted from soft pebbled leather with a adjustable strap, it transitions seamlessly from day to night. The signature turn-lock closure adds a touch of elegance.',
    shortDescription: 'Compact pebbled leather crossbody with adjustable strap',
    price: 295,
    originalPrice: 340,
    category: 'crossbody',
    subcategory: 'evening',
    brand: 'Petite Paris',
    material: 'Pebbled calfskin leather',
    color: 'Blush Pink',
    colors: [
      { name: 'Blush Pink', hex: '#F4C2C2', images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800'] },
      { name: 'Black', hex: '#000000', images: ['https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800'] },
      { name: 'Cream', hex: '#F5F5DC', images: ['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800'] }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800', alt: 'Mini Crossbody Bag - Blush Pink', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800', alt: 'Mini Crossbody Bag - Black', isPrimary: false }
    ],
    dimensions: { length: 7, width: 3, height: 5, weight: 0.8 },
    features: ['Adjustable crossbody strap', 'Turn-lock closure', 'Interior card slots', 'Microfiber lining', 'Lightweight design'],
    tags: ['evening', 'compact', 'crossbody', 'leather'],
    inventory: { quantity: 40, reserved: 0, lowStockThreshold: 8, trackQuantity: true, allowBackorder: false },
    isActive: true,
    isFeatured: true,
    isNewArrival: true,
    sortOrder: 2,
    seo: { metaTitle: 'Mini Crossbody Bag - Pebbled Leather', metaDescription: 'Discover the Mini Crossbody Bag in soft pebbled leather. Perfect for day-to-night transitions.', keywords: ['crossbody', 'pebbled leather', 'mini bag'] },
    ratings: { average: 4.6, count: 89 }
  },
  {
    name: 'Structured Shoulder Bag',
    description: 'Architectural lines meet functional design in this structured shoulder bag. The boxy silhouette maintains its shape while the supple leather softens with wear. Features a spacious interior with a dedicated laptop sleeve and organized compartments.',
    shortDescription: 'Architectural structured shoulder bag with laptop sleeve',
    price: 525,
    originalPrice: 625,
    category: 'shoulder',
    subcategory: 'work',
    brand: 'Structura',
    material: 'Saffiano leather',
    color: 'Navy Blue',
    colors: [
      { name: 'Navy Blue', hex: '#001F3F', images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800'] },
      { name: 'Black', hex: '#000000', images: ['https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800'] },
      { name: 'Burgundy', hex: '#800020', images: ['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800'] }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800', alt: 'Structured Shoulder Bag - Navy Blue', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800', alt: 'Structured Shoulder Bag - Black', isPrimary: false }
    ],
    dimensions: { length: 13, width: 5, height: 10, weight: 2.5 },
    features: ['Saffiano leather (scratch-resistant)', 'Padded laptop sleeve (fits 13")', 'Zippered main compartment', 'Interior organization pockets', 'Detachable shoulder strap'],
    tags: ['work', 'structured', 'laptop', 'saffiano'],
    inventory: { quantity: 18, reserved: 0, lowStockThreshold: 5, trackQuantity: true, allowBackorder: true },
    isActive: true,
    isFeatured: true,
    isNewArrival: false,
    sortOrder: 3,
    seo: { metaTitle: 'Structured Shoulder Bag - Saffiano Leather', metaDescription: 'Professional structured shoulder bag with laptop sleeve. Scratch-resistant Saffiano leather.', keywords: ['shoulder bag', 'saffiano leather', 'work bag'] },
    ratings: { average: 4.7, count: 67 }
  },
  {
    name: 'Urban Explorer Backpack',
    description: 'Designed for the modern commuter, this backpack combines technical materials with refined aesthetics. Water-resistant nylon exterior, padded laptop compartment, and ergonomic straps make it perfect for daily adventures. Multiple quick-access pockets keep essentials within reach.',
    shortDescription: 'Water-resistant nylon backpack with laptop compartment',
    price: 345,
    originalPrice: 395,
    category: 'backpack',
    subcategory: 'travel',
    brand: 'Urban Peak',
    material: 'Ballistic nylon with leather trim',
    color: 'Charcoal Grey',
    colors: [
      { name: 'Charcoal Grey', hex: '#36454F', images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800'] },
      { name: 'Black', hex: '#000000', images: ['https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800'] },
      { name: 'Olive Green', hex: '#556B2F', images: ['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800'] }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800', alt: 'Urban Explorer Backpack - Charcoal Grey', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800', alt: 'Urban Explorer Backpack - Black', isPrimary: false }
    ],
    dimensions: { length: 12, width: 7, height: 17, weight: 2.8 },
    features: ['Ballistic nylon (water-resistant)', 'Padded 15" laptop compartment', 'Ergonomic padded straps', 'Luggage pass-through sleeve', 'Quick-access front pocket', 'Side water bottle pockets'],
    tags: ['travel', 'commuter', 'backpack', 'water-resistant'],
    inventory: { quantity: 30, reserved: 0, lowStockThreshold: 6, trackQuantity: true, allowBackorder: false },
    isActive: true,
    isFeatured: false,
    isNewArrival: true,
    sortOrder: 4,
    seo: { metaTitle: 'Urban Explorer Backpack - Water-Resistant', metaDescription: 'Commuter backpack with laptop compartment. Water-resistant ballistic nylon with leather trim.', keywords: ['backpack', 'water-resistant', 'commuter', 'laptop'] },
    ratings: { average: 4.9, count: 156 }
  },
  {
    name: 'Evening Clutch',
    description: 'An exquisite evening clutch handcrafted from metallic leather with a jeweled magnetic closure. The compact interior fits your phone, cards, and lipstick. Comes with a detachable chain strap for versatile styling. The perfect finishing touch for special occasions.',
    shortDescription: 'Metallic leather evening clutch with jeweled closure',
    price: 385,
    originalPrice: 450,
    category: 'clutch',
    subcategory: 'evening',
    brand: 'Soirée',
    material: 'Metallic lambskin leather',
    color: 'Champagne Gold',
    colors: [
      { name: 'Champagne Gold', hex: '#F7E7CE', images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800'] },
      { name: 'Silver', hex: '#C0C0C0', images: ['https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800'] },
      { name: 'Rose Gold', hex: '#E8B4B8', images: ['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800'] }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800', alt: 'Evening Clutch - Champagne Gold', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800', alt: 'Evening Clutch - Silver', isPrimary: false }
    ],
    dimensions: { length: 9, width: 1.5, height: 5.5, weight: 0.4 },
    features: ['Metallic lambskin leather', 'Jeweled magnetic closure', 'Detachable chain strap (20")', 'Interior card slots', 'Mirror pocket', 'Protective dust bag included'],
    tags: ['evening', 'clutch', 'metallic', 'occasion'],
    inventory: { quantity: 22, reserved: 0, lowStockThreshold: 5, trackQuantity: true, allowBackorder: false },
    isActive: true,
    isFeatured: true,
    isNewArrival: false,
    sortOrder: 5,
    seo: { metaTitle: 'Evening Clutch - Metallic Leather', metaDescription: 'Exquisite metallic leather evening clutch with jeweled closure. Detachable chain strap included.', keywords: ['clutch', 'evening bag', 'metallic leather', 'occasion'] },
    ratings: { average: 4.5, count: 43 }
  },
  {
    name: 'Bifold Wallet',
    description: 'Slim yet spacious, this bifold wallet is crafted from premium bridle leather that ages beautifully. Features 8 card slots, 2 bill compartments, and a coin pocket with snap closure. RFID-blocking technology protects your cards from unauthorized scanning.',
    shortDescription: 'Premium bridle leather bifold wallet with RFID protection',
    price: 125,
    originalPrice: 150,
    category: 'wallet',
    subcategory: 'accessories',
    brand: 'Heritage Goods',
    material: 'Bridle leather',
    color: 'Dark Brown',
    colors: [
      { name: 'Dark Brown', hex: '#654321', images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800'] },
      { name: 'Black', hex: '#000000', images: ['https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800'] },
      { name: 'Tan', hex: '#D2B48C', images: ['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800'] }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800', alt: 'Bifold Wallet - Dark Brown', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800', alt: 'Bifold Wallet - Black', isPrimary: false }
    ],
    dimensions: { length: 4.5, width: 0.5, height: 3.5, weight: 0.15 },
    features: ['Premium bridle leather', '8 card slots', '2 bill compartments', 'Snap coin pocket', 'RFID-blocking technology', 'Hand-stitched edges'],
    tags: ['wallet', 'bridle leather', 'RFID', 'accessories'],
    inventory: { quantity: 50, reserved: 0, lowStockThreshold: 10, trackQuantity: true, allowBackorder: false },
    isActive: true,
    isFeatured: false,
    isNewArrival: false,
    sortOrder: 6,
    seo: { metaTitle: 'Bifold Wallet - Bridle Leather RFID', metaDescription: 'Slim bifold wallet in premium bridle leather with RFID protection. Ages beautifully over time.', keywords: ['wallet', 'bridle leather', 'RFID', 'bifold'] },
    ratings: { average: 4.8, count: 201 }
  },
  {
    name: 'Weekender Travel Bag',
    description: 'The ultimate travel companion for weekend getaways. Spacious main compartment with a separate shoe/laundry bag, padded laptop sleeve, and multiple organization pockets. Premium canvas with leather accents and durable hardware. Fits in overhead compartments.',
    shortDescription: 'Spacious canvas weekender with shoe compartment',
    price: 425,
    originalPrice: 495,
    category: 'travel',
    subcategory: 'luggage',
    brand: 'Voyageur',
    material: 'Heavyweight canvas with full-grain leather trim',
    color: 'Olive Green',
    colors: [
      { name: 'Olive Green', hex: '#556B2F', images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800'] },
      { name: 'Navy Blue', hex: '#001F3F', images: ['https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800'] },
      { name: 'Tan', hex: '#D2B48C', images: ['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800'] }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800', alt: 'Weekender Travel Bag - Olive Green', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800', alt: 'Weekender Travel Bag - Navy Blue', isPrimary: false }
    ],
    dimensions: { length: 20, width: 10, height: 12, weight: 3.5 },
    features: ['Heavyweight water-resistant canvas', 'Separate shoe/laundry compartment', 'Padded 15" laptop sleeve', 'Interior mesh pockets', 'Detachable shoulder strap', 'Luggage handle pass-through', 'YKK zippers'],
    tags: ['travel', 'weekender', 'canvas', 'luggage'],
    inventory: { quantity: 15, reserved: 0, lowStockThreshold: 3, trackQuantity: true, allowBackorder: true },
    isActive: true,
    isFeatured: true,
    isNewArrival: true,
    sortOrder: 7,
    seo: { metaTitle: 'Weekender Travel Bag - Canvas & Leather', metaDescription: 'Spacious weekender bag with shoe compartment and laptop sleeve. Canvas with leather trim.', keywords: ['weekender', 'travel bag', 'canvas', 'luggage'] },
    ratings: { average: 4.7, count: 78 }
  },
  {
    name: 'Silk Scarf',
    description: 'Luxurious 100% mulberry silk scarf featuring an exclusive hand-drawn print. The generous size allows for versatile styling - wear as a neck scarf, headscarf, or tied to your bag handle. Hand-rolled edges for a premium finish.',
    shortDescription: '100% mulberry silk scarf with exclusive print',
    price: 185,
    originalPrice: 220,
    category: 'accessories',
    subcategory: 'scarves',
    brand: 'Atelier Silk',
    material: '100% mulberry silk',
    color: 'Multi-color',
    colors: [
      { name: 'Botanical Print', hex: '#8FBC8F', images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800'] },
      { name: 'Geometric Navy', hex: '#001F3F', images: ['https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800'] },
      { name: 'Abstract Blush', hex: '#F4C2C2', images: ['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800'] }
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800', alt: 'Silk Scarf - Botanical Print', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1584030875647-4e1c5a5b4b4b?w=800', alt: 'Silk Scarf - Geometric Navy', isPrimary: false }
    ],
    dimensions: { length: 35, width: 35, height: 0.01, weight: 0.1 },
    features: ['100% mulberry silk', 'Hand-rolled edges', 'Exclusive hand-drawn prints', 'Versatile 35" x 35" size', 'Gift box included', 'Dry clean only'],
    tags: ['accessories', 'silk', 'scarf', 'gift'],
    inventory: { quantity: 35, reserved: 0, lowStockThreshold: 8, trackQuantity: true, allowBackorder: false },
    isActive: true,
    isFeatured: false,
    isNewArrival: true,
    sortOrder: 8,
    seo: { metaTitle: 'Silk Scarf - 100% Mulberry Silk', metaDescription: 'Luxurious mulberry silk scarf with exclusive prints. Hand-rolled edges, versatile styling.', keywords: ['silk scarf', 'mulberry silk', 'accessories', 'gift'] },
    ratings: { average: 4.6, count: 52 }
  }
];

const sampleAdmin = {
  email: 'admin@premium-bags.com',
  password: 'Admin@123',
  firstName: 'Admin',
  lastName: 'User',
  role: 'admin',
  isActive: true,
  emailVerified: true
};

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await mongoose.connect(config.mongodb.uri, config.mongodb.options);
    console.log('✅ Connected to MongoDB');
    
    // Clear existing data
    await Product.deleteMany({});
    await User.deleteMany({});
    console.log('🗑️  Cleared existing data');
    
    // Create admin user
    const adminUser = await User.create(sampleAdmin);
    console.log('👤 Created admin user:', adminUser.email);
    
    // Create products
    const products = await Product.insertMany(sampleProducts);
    console.log(`📦 Created ${products.length} products`);
    
    // Log summary
    console.log('\n📊 Seeding Summary:');
    console.log(`   Users: 1 (admin)`);
    console.log(`   Products: ${products.length}`);
    console.log(`   Categories: ${[...new Set(products.map(p => p.category))].join(', ')}`);
    console.log(`   Featured: ${products.filter(p => p.isFeatured).length}`);
    console.log(`   New Arrivals: ${products.filter(p => p.isNewArrival).length}`);
    
    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n🔐 Admin Login:');
    console.log(`   Email: ${sampleAdmin.email}`);
    console.log(`   Password: ${sampleAdmin.password}`);
    
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error(error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleProducts, sampleAdmin };
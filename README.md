# Premium Bag E-Commerce API

A robust, production-ready backend for a premium bag e-commerce platform built with Node.js, Express.js, and MongoDB.

## Features

### Products & Inventory
- Complete product catalog with categories (tote, crossbody, shoulder, backpack, clutch, wallet, travel, accessories)
- Multi-color support with hex codes and images
- Inventory tracking with stock levels, reservations, and low-stock alerts
- Backorder support
- Featured products and new arrivals
- Full-text search across name, description, brand, and tags
- Filtering by category, price range, brand, color
- Sorting by price, date, rating, name

### Cart & Orders
- User-specific shopping carts with persistent storage
- Add/update/remove items with quantity validation
- Real-time inventory availability checking
- Price synchronization with current product prices
- Complete checkout flow with shipping/billing addresses
- Multiple payment methods (credit card, debit card, PayPal, Apple Pay, Google Pay, bank transfer)
- Shipping methods (standard, express, overnight, pickup)
- Order status tracking (pending → confirmed → processing → shipped → delivered)
- Payment status tracking
- Order cancellation with inventory release
- Admin order management

### User Data
- Secure authentication with JWT (access + refresh tokens)
- Password hashing with bcrypt (12 rounds)
- User profiles with addresses
- Order history with pagination
- Address management (add, update, delete, set default)
- Role-based access control (customer, admin)
- Password change with current password verification

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18+
- **Database**: MongoDB with Mongoose 8
- **Authentication**: JWT with bcryptjs
- **Validation**: express-validator
- **Security**: helmet, cors, rate-limiting
- **Logging**: morgan
- **Compression**: compression

## Project Structure

```
src/
├── config/           # Configuration files
│   ├── index.js      # Main config
│   └── database.js   # MongoDB connection
├── controllers/      # Request handlers
│   ├── productController.js
│   ├── cartController.js
│   ├── orderController.js
│   └── userController.js
├── middleware/       # Custom middleware
│   ├── auth.js       # Authentication & authorization
│   ├── validate.js   # Validation error handling
│   └── errorHandler.js # Global error handling
├── models/           # Mongoose models
│   ├── User.js
│   ├── Product.js
│   ├── Cart.js
│   └── Order.js
├── routes/           # API routes
│   ├── productRoutes.js
│   ├── cartRoutes.js
│   ├── orderRoutes.js
│   └── userRoutes.js
├── validators/       # Input validation rules
│   ├── productValidators.js
│   ├── cartOrderValidators.js
│   └── userValidators.js
├── app.js            # Express app setup
├── server.js         # Entry point
└── seed.js           # Database seeding
```

## API Endpoints

### Products (Public)
```
GET    /api/products              # List products with filters
GET    /api/products/featured     # Get featured products
GET    /api/products/new-arrivals # Get new arrivals
GET    /api/products/categories   # Get categories with counts
GET    /api/products/brands       # Get brands with counts
GET    /api/products/:id          # Get product by ID
GET    /api/products/slug/:slug   # Get product by slug
GET    /api/products/:id/related  # Get related products
```

### Products (Admin)
```
POST   /api/products              # Create product
PUT    /api/products/:id          # Update product
DELETE /api/products/:id          # Delete product
PATCH  /api/products/:id/inventory # Update inventory
```

### Cart (Authenticated)
```
GET    /api/cart                  # Get cart
POST   /api/cart/items            # Add item to cart
PUT    /api/cart/items/:productId # Update item quantity
DELETE /api/cart/items/:productId # Remove item from cart
DELETE /api/cart                  # Clear cart
POST   /api/cart/sync             # Sync with current prices
```

### Orders (Authenticated)
```
POST   /api/orders                # Create order from cart
GET    /api/orders                # Get user's orders
GET    /api/orders/:id            # Get order details
POST   /api/orders/:id/cancel     # Cancel order
```

### Orders (Admin)
```
GET    /api/orders/admin/all      # Get all orders
GET    /api/orders/admin/stats    # Get order statistics
GET    /api/orders/admin/:id      # Get order details (admin)
PATCH  /api/orders/admin/:id/status  # Update order status
PATCH  /api/orders/admin/:id/payment # Update payment status
```

### Users (Public)
```
POST   /api/users/register        # Register new user
POST   /api/users/login           # Login
POST   /api/users/refresh-token   # Refresh access token
POST   /api/users/forgot-password # Request password reset
POST   /api/users/reset-password  # Reset password
```

### Users (Authenticated)
```
GET    /api/users/profile         # Get current user profile
PUT    /api/users/profile         # Update profile
PUT    /api/users/change-password # Change password
GET    /api/users/orders          # Get order history
GET    /api/users/addresses       # Get addresses
POST   /api/users/addresses       # Add address
PUT    /api/users/addresses/:id   # Update address
DELETE /api/users/addresses/:id   # Delete address
```

### Users (Admin)
```
GET    /api/users                 # Get all users
GET    /api/users/:id             # Get user by ID
PUT    /api/users/:id             # Update user
DELETE /api/users/:id             # Delete user
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB 6+ (local or Atlas)

### Installation

1. Clone and navigate to the project:
```bash
cd premium-bag-ecommerce
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start MongoDB (if local):
```bash
# Windows
net start MongoDB

# macOS (Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

5. Seed the database (optional):
```bash
npm run seed
```

6. Start development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### Production Build
```bash
npm start
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| NODE_ENV | Environment | development |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/premium-bags |
| JWT_SECRET | JWT signing secret | (required) |
| JWT_EXPIRES_IN | Access token expiry | 7d |
| JWT_REFRESH_EXPIRES_IN | Refresh token expiry | 30d |
| CORS_ORIGIN | Allowed origin | http://localhost:3000 |

## Authentication

Include the access token in the Authorization header:
```
Authorization: Bearer <access_token>
```

Or use the httpOnly cookie (set automatically on login).

### Token Refresh
```bash
POST /api/users/refresh-token
Content-Type: application/json

{
  "refreshToken": "<refresh_token>"
}
```

## Sample Data

Run `npm run seed` to populate the database with:
- 1 admin user (admin@premium-bags.com / Admin@123)
- 10 premium bag products across all categories
- Various colors, inventory levels, and featured/new arrival flags

## API Response Format

### Success
```json
{
  "success": true,
  "data": {},
  "message": "Optional message"
}
```

### Error
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    { "field": "email", "message": "Invalid email", "value": "invalid" }
  ]
}
```

### Pagination
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 100,
    "pages": 9
  }
}
```

## Validation

All endpoints use express-validator for input validation. Validation errors return 400 with detailed field errors.

## Error Handling

Centralized error handling with appropriate HTTP status codes:
- 400: Bad Request (validation errors)
- 401: Unauthorized (invalid/expired token)
- 403: Forbidden (insufficient permissions)
- 404: Not Found
- 500: Internal Server Error

## Security Features

- Helmet.js for security headers
- CORS configuration
- Rate limiting (100 requests/15 min per IP)
- Password hashing (bcrypt, 12 rounds)
- JWT with short expiry + refresh tokens
- Input validation and sanitization
- MongoDB injection prevention via Mongoose

## Testing

```bash
npm test
```

## License

MIT
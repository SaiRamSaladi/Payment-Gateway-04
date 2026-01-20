require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./config/schema');
const { authenticateMerchant } = require('./config/middleware');
const healthController = require('./controllers/healthController');
const orderController = require('./controllers/orderController');
const paymentController = require('./controllers/paymentController');
const testController = require('./controllers/testController');

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initializeDatabase().catch((error) => {
  console.error('Fatal database error:', error);
  // Don't exit - let server start in degraded mode for development
});

// Routes

// Health check (no auth required)
app.get('/health', healthController.getHealth);

// Test endpoints (no auth required)
app.get('/api/v1/test/merchant', testController.getTestMerchant);

// Order endpoints
app.post('/api/v1/orders', authenticateMerchant, orderController.createOrder);
app.get('/api/v1/orders/:order_id', authenticateMerchant, orderController.getOrder);
app.get('/api/v1/orders/:order_id/public', orderController.getOrderPublic);

// Payment endpoints
app.post('/api/v1/payments', authenticateMerchant, paymentController.createPayment);
app.get('/api/v1/payments', authenticateMerchant, paymentController.listPayments);
app.get('/api/v1/payments/:payment_id', authenticateMerchant, paymentController.getPayment);
app.post('/api/v1/payments/public', paymentController.createPaymentPublic);
app.get('/api/v1/payments/:payment_id/public', paymentController.getPaymentPublic);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND_ERROR',
      description: 'Endpoint not found',
    },
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      description: 'Internal server error',
    },
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Payment Gateway API running on port ${PORT}`);
});

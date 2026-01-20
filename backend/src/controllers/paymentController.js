const orderService = require('../services/orderService');
const paymentService = require('../services/paymentService');
const { validateVPA, validateCardNumber, detectCardNetwork, validateCardExpiry } = require('../utils/validators');

/**
 * Create a new payment
 * POST /api/v1/payments
 */
const createPayment = async (req, res) => {
  try {
    const { order_id, method, vpa, card } = req.body;
    const merchant = req.merchant;

    // Validate order exists and belongs to merchant
    const order = await orderService.getOrderById(order_id);

    if (!order) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Order not found',
        },
      });
    }

    if (order.merchant_id !== merchant.id) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Order not found',
        },
      });
    }

    // Validate payment method
    if (!method || (method !== 'upi' && method !== 'card')) {
      return res.status(400).json({
        error: {
          code: 'BAD_REQUEST_ERROR',
          description: 'Invalid payment method',
        },
      });
    }

    let payment;

    if (method === 'upi') {
      // UPI Payment Validation
      if (!vpa) {
        return res.status(400).json({
          error: {
            code: 'BAD_REQUEST_ERROR',
            description: 'VPA is required for UPI payments',
          },
        });
      }

      if (!validateVPA(vpa)) {
        return res.status(400).json({
          error: {
            code: 'INVALID_VPA',
            description: 'VPA format is invalid',
          },
        });
      }

      // Create UPI payment
      payment = await paymentService.createPayment(
        order_id,
        merchant.id,
        order.amount,
        order.currency,
        'upi',
        vpa
      );
    } else if (method === 'card') {
      // Card Payment Validation
      if (!card || !card.number || !card.expiry_month || !card.expiry_year || !card.cvv || !card.holder_name) {
        return res.status(400).json({
          error: {
            code: 'BAD_REQUEST_ERROR',
            description: 'Card details are incomplete',
          },
        });
      }

      // Validate card number
      if (!validateCardNumber(card.number)) {
        return res.status(400).json({
          error: {
            code: 'INVALID_CARD',
            description: 'Card number is invalid',
          },
        });
      }

      // Validate expiry date
      if (!validateCardExpiry(card.expiry_month, card.expiry_year)) {
        return res.status(400).json({
          error: {
            code: 'EXPIRED_CARD',
            description: 'Card has expired',
          },
        });
      }

      // Detect card network
      const cardNetwork = detectCardNetwork(card.number);

      // Extract last 4 digits
      const cleaned = card.number.replace(/[\s-]/g, '');
      const cardLast4 = cleaned.slice(-4);

      // Create card payment
      payment = await paymentService.createPayment(
        order_id,
        merchant.id,
        order.amount,
        order.currency,
        'card',
        null,
        cardNetwork,
        cardLast4
      );
    }

    // Process payment asynchronously (don't wait for it)
    paymentService.processPayment(payment).catch((error) => {
      console.error('Error processing payment:', error);
    });

    return res.status(201).json(payment);
  } catch (error) {
    console.error('Error creating payment:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'Failed to create payment',
      },
    });
  }
};

/**
 * Create a new payment (Public - for checkout page)
 * POST /api/v1/payments/public
 */
const createPaymentPublic = async (req, res) => {
  try {
    const { order_id, method, vpa, card } = req.body;

    // Validate order exists
    const order = await orderService.getOrderById(order_id);

    if (!order) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Order not found',
        },
      });
    }

    // Validate payment method
    if (!method || (method !== 'upi' && method !== 'card')) {
      return res.status(400).json({
        error: {
          code: 'BAD_REQUEST_ERROR',
          description: 'Invalid payment method',
        },
      });
    }

    let payment;

    if (method === 'upi') {
      // UPI Payment Validation
      if (!vpa) {
        return res.status(400).json({
          error: {
            code: 'BAD_REQUEST_ERROR',
            description: 'VPA is required for UPI payments',
          },
        });
      }

      if (!validateVPA(vpa)) {
        return res.status(400).json({
          error: {
            code: 'INVALID_VPA',
            description: 'VPA format is invalid',
          },
        });
      }

      // Create UPI payment
      payment = await paymentService.createPayment(
        order_id,
        order.merchant_id,
        order.amount,
        order.currency,
        'upi',
        vpa
      );
    } else if (method === 'card') {
      // Card Payment Validation
      if (!card || !card.number || !card.expiry_month || !card.expiry_year || !card.cvv || !card.holder_name) {
        return res.status(400).json({
          error: {
            code: 'BAD_REQUEST_ERROR',
            description: 'Card details are incomplete',
          },
        });
      }

      // Validate card number
      if (!validateCardNumber(card.number)) {
        return res.status(400).json({
          error: {
            code: 'INVALID_CARD',
            description: 'Card number is invalid',
          },
        });
      }

      // Validate expiry date
      if (!validateCardExpiry(card.expiry_month, card.expiry_year)) {
        return res.status(400).json({
          error: {
            code: 'EXPIRED_CARD',
            description: 'Card has expired',
          },
        });
      }

      // Detect card network
      const cardNetwork = detectCardNetwork(card.number);

      // Extract last 4 digits
      const cleaned = card.number.replace(/[\s-]/g, '');
      const cardLast4 = cleaned.slice(-4);

      // Create card payment
      payment = await paymentService.createPayment(
        order_id,
        order.merchant_id,
        order.amount,
        order.currency,
        'card',
        null,
        cardNetwork,
        cardLast4
      );
    }

    // Process payment asynchronously
    paymentService.processPayment(payment).catch((error) => {
      console.error('Error processing payment:', error);
    });

    return res.status(201).json(payment);
  } catch (error) {
    console.error('Error creating payment:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'Failed to create payment',
      },
    });
  }
};

/**
 * Get payment by ID
 * GET /api/v1/payments/:payment_id
 */
const getPayment = async (req, res) => {
  try {
    const { payment_id } = req.params;
    const merchant = req.merchant;

    const payment = await paymentService.getPaymentById(payment_id);

    if (!payment) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Payment not found',
        },
      });
    }

    // Verify merchant owns this payment
    if (payment.merchant_id !== merchant.id) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Payment not found',
        },
      });
    }

    return res.status(200).json(payment);
  } catch (error) {
    console.error('Error getting payment:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'Failed to get payment',
      },
    });
  }
};

/**
 * Get payment by ID (Public - for checkout page)
 * GET /api/v1/payments/:payment_id/public
 */
const getPaymentPublic = async (req, res) => {
  try {
    const { payment_id } = req.params;

    const payment = await paymentService.getPaymentById(payment_id);

    if (!payment) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Payment not found',
        },
      });
    }

    return res.status(200).json(payment);
  } catch (error) {
    console.error('Error getting payment:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'Failed to get payment',
      },
    });
  }
};

/**
 * Get all payments for a merchant
 * GET /api/v1/payments
 */
const listPayments = async (req, res) => {
  try {
    const merchant = req.merchant;
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    const payments = await paymentService.getPaymentsByMerchant(merchant.id, limit, offset);

    return res.status(200).json(payments);
  } catch (error) {
    console.error('Error listing payments:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'Failed to list payments',
      },
    });
  }
};

module.exports = { createPayment, createPaymentPublic, getPayment, getPaymentPublic, listPayments };

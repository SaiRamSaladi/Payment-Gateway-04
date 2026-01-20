const orderService = require('../services/orderService');

/**
 * Create a new order
 * POST /api/v1/orders
 */
const createOrder = async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt, notes } = req.body;
    const merchant = req.merchant;

    // Validate amount
    if (!amount || !Number.isInteger(amount) || amount < 100) {
      return res.status(400).json({
        error: {
          code: 'BAD_REQUEST_ERROR',
          description: 'amount must be at least 100',
        },
      });
    }

    // Create order
    const order = await orderService.createOrder(
      merchant.id,
      amount,
      currency,
      receipt,
      notes
    );

    return res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'Failed to create order',
      },
    });
  }
};

/**
 * Get order by ID
 * GET /api/v1/orders/:order_id
 */
const getOrder = async (req, res) => {
  try {
    const { order_id } = req.params;
    const merchant = req.merchant;

    const order = await orderService.getOrderById(order_id);

    if (!order) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Order not found',
        },
      });
    }

    // Verify merchant owns this order
    if (order.merchant_id !== merchant.id) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Order not found',
        },
      });
    }

    return res.status(200).json(order);
  } catch (error) {
    console.error('Error getting order:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'Failed to get order',
      },
    });
  }
};

/**
 * Get order by ID (Public - for checkout page)
 * GET /api/v1/orders/:order_id/public
 */
const getOrderPublic = async (req, res) => {
  try {
    const { order_id } = req.params;

    const order = await orderService.getOrderById(order_id);

    if (!order) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Order not found',
        },
      });
    }

    // Return only public information
    return res.status(200).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      status: order.status,
    });
  } catch (error) {
    console.error('Error getting order:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'Failed to get order',
      },
    });
  }
};

module.exports = { createOrder, getOrder, getOrderPublic };

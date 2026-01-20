const pool = require('../config/database');
const { generateOrderId, formatTimestamp } = require('../utils/helpers');

/**
 * Create a new order
 */
const createOrder = async (merchantId, amount, currency = 'INR', receipt = null, notes = null) => {
  const orderId = generateOrderId();
  
  const result = await pool.query(
    `INSERT INTO orders (id, merchant_id, amount, currency, receipt, notes, status, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, 'created', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
     RETURNING *`,
    [orderId, merchantId, amount, currency, receipt, notes ? JSON.stringify(notes) : null]
  );

  const order = result.rows[0];
  return formatOrderResponse(order);
};

/**
 * Get order by ID
 */
const getOrderById = async (orderId) => {
  const result = await pool.query(
    'SELECT * FROM orders WHERE id = $1',
    [orderId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return formatOrderResponse(result.rows[0]);
};

/**
 * Get orders by merchant
 */
const getOrdersByMerchant = async (merchantId, limit = 50, offset = 0) => {
  const result = await pool.query(
    'SELECT * FROM orders WHERE merchant_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
    [merchantId, limit, offset]
  );

  return result.rows.map(formatOrderResponse);
};

/**
 * Update order status
 */
const updateOrderStatus = async (orderId, status) => {
  const result = await pool.query(
    'UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
    [status, orderId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return formatOrderResponse(result.rows[0]);
};

/**
 * Format order response
 */
const formatOrderResponse = (order) => {
  return {
    id: order.id,
    merchant_id: order.merchant_id,
    amount: order.amount,
    currency: order.currency,
    receipt: order.receipt,
    notes: order.notes ? (typeof order.notes === 'string' ? JSON.parse(order.notes) : order.notes) : {},
    status: order.status,
    created_at: formatTimestamp(order.created_at),
    updated_at: formatTimestamp(order.updated_at),
  };
};

module.exports = {
  createOrder,
  getOrderById,
  getOrdersByMerchant,
  updateOrderStatus,
  formatOrderResponse,
};

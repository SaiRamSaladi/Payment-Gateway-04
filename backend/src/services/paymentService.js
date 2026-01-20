const pool = require('../config/database');
const {
  generatePaymentId,
  formatTimestamp,
  getProcessingDelay,
  determinePaymentSuccess,
  getPaymentErrorDetails,
} = require('../utils/helpers');
const { validateVPA, validateCardNumber, detectCardNetwork, validateCardExpiry } = require('../utils/validators');

/**
 * Create a new payment
 */
const createPayment = async (
  orderId,
  merchantId,
  amount,
  currency,
  method,
  vpa = null,
  cardNetwork = null,
  cardLast4 = null
) => {
  const paymentId = generatePaymentId();

  const result = await pool.query(
    `INSERT INTO payments (id, order_id, merchant_id, amount, currency, method, status, vpa, card_network, card_last4, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, 'processing', $7, $8, $9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
     RETURNING *`,
    [paymentId, orderId, merchantId, amount, currency, method, vpa, cardNetwork, cardLast4]
  );

  const payment = result.rows[0];
  return formatPaymentResponse(payment);
};

/**
 * Get payment by ID
 */
const getPaymentById = async (paymentId) => {
  const result = await pool.query(
    'SELECT * FROM payments WHERE id = $1',
    [paymentId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return formatPaymentResponse(result.rows[0]);
};

/**
 * Get payments by order
 */
const getPaymentsByOrder = async (orderId) => {
  const result = await pool.query(
    'SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at DESC',
    [orderId]
  );

  return result.rows.map(formatPaymentResponse);
};

/**
 * Get payments by merchant
 */
const getPaymentsByMerchant = async (merchantId, limit = 50, offset = 0) => {
  const result = await pool.query(
    'SELECT * FROM payments WHERE merchant_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
    [merchantId, limit, offset]
  );

  return result.rows.map(formatPaymentResponse);
};

/**
 * Update payment status
 */
const updatePaymentStatus = async (paymentId, status, errorCode = null, errorDescription = null) => {
  const result = await pool.query(
    `UPDATE payments 
     SET status = $1, error_code = $2, error_description = $3, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $4 
     RETURNING *`,
    [status, errorCode, errorDescription, paymentId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return formatPaymentResponse(result.rows[0]);
};

/**
 * Process payment asynchronously
 */
const processPayment = async (payment) => {
  return new Promise(async (resolve) => {
    try {
      // Get processing delay
      const delay = getProcessingDelay();

      // Wait for processing delay
      setTimeout(async () => {
        try {
          // Determine success/failure
          const isSuccess = determinePaymentSuccess(payment.method);

          if (isSuccess) {
            // Update to success
            const updated = await updatePaymentStatus(payment.id, 'success');
            resolve(updated);
          } else {
            // Update to failed with error
            const errorDetails = getPaymentErrorDetails();
            const updated = await updatePaymentStatus(
              payment.id,
              'failed',
              errorDetails.code,
              errorDetails.description
            );
            resolve(updated);
          }
        } catch (error) {
          console.error('Error in payment processing:', error);
          // Resolve with payment object anyway
          resolve(payment);
        }
      }, delay);
    } catch (error) {
      console.error('Error in processPayment:', error);
      resolve(payment);
    }
  });
};

/**
 * Format payment response
 */
const formatPaymentResponse = (payment) => {
  const response = {
    id: payment.id,
    order_id: payment.order_id,
    merchant_id: payment.merchant_id,
    amount: payment.amount,
    currency: payment.currency,
    method: payment.method,
    status: payment.status,
    created_at: formatTimestamp(payment.created_at),
    updated_at: formatTimestamp(payment.updated_at),
  };

  // Add method-specific fields
  if (payment.method === 'upi' && payment.vpa) {
    response.vpa = payment.vpa;
  }

  if (payment.method === 'card') {
    if (payment.card_network) {
      response.card_network = payment.card_network;
    }
    if (payment.card_last4) {
      response.card_last4 = payment.card_last4;
    }
  }

  // Add error details if payment failed
  if (payment.status === 'failed') {
    if (payment.error_code) {
      response.error_code = payment.error_code;
    }
    if (payment.error_description) {
      response.error_description = payment.error_description;
    }
  }

  return response;
};

module.exports = {
  createPayment,
  getPaymentById,
  getPaymentsByOrder,
  getPaymentsByMerchant,
  updatePaymentStatus,
  processPayment,
  formatPaymentResponse,
};

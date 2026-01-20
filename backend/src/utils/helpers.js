const crypto = require('crypto');

/**
 * Generate random alphanumeric string of specified length
 */
const generateRandomString = (length) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Generate Order ID: order_ + 16 alphanumeric characters
 */
const generateOrderId = () => {
  return 'order_' + generateRandomString(16);
};

/**
 * Generate Payment ID: pay_ + 16 alphanumeric characters
 */
const generatePaymentId = () => {
  return 'pay_' + generateRandomString(16);
};

/**
 * Format timestamp to ISO 8601
 */
const formatTimestamp = (date) => {
  if (typeof date === 'string') {
    date = new Date(date);
  }
  return date.toISOString();
};

/**
 * Calculate processing delay
 * Returns delay in milliseconds
 */
const getProcessingDelay = () => {
  const testMode = process.env.TEST_MODE === 'true';
  
  if (testMode) {
    const testDelay = parseInt(process.env.TEST_PROCESSING_DELAY, 10) || 1000;
    return testDelay;
  }

  const minDelay = parseInt(process.env.PROCESSING_DELAY_MIN, 10) || 5000;
  const maxDelay = parseInt(process.env.PROCESSING_DELAY_MAX, 10) || 10000;
  
  return Math.random() * (maxDelay - minDelay) + minDelay;
};

/**
 * Determine payment success/failure
 */
const determinePaymentSuccess = (method) => {
  const testMode = process.env.TEST_MODE === 'true';
  
  if (testMode) {
    const testSuccess = process.env.TEST_PAYMENT_SUCCESS !== 'false';
    return testSuccess;
  }

  const upiSuccessRate = parseFloat(process.env.UPI_SUCCESS_RATE) || 0.90;
  const cardSuccessRate = parseFloat(process.env.CARD_SUCCESS_RATE) || 0.95;
  
  const successRate = method === 'upi' ? upiSuccessRate : cardSuccessRate;
  return Math.random() < successRate;
};

/**
 * Get random error code and description for failed payment
 */
const getPaymentErrorDetails = () => {
  const errors = [
    { code: 'PAYMENT_FAILED', description: 'Payment processing failed. Please try again.' },
    { code: 'PAYMENT_FAILED', description: 'Insufficient funds. Please check your account.' },
    { code: 'PAYMENT_FAILED', description: 'Bank declined the transaction. Please try another method.' },
    { code: 'PAYMENT_FAILED', description: 'Transaction timeout. Please try again.' },
  ];
  return errors[Math.floor(Math.random() * errors.length)];
};

module.exports = {
  generateRandomString,
  generateOrderId,
  generatePaymentId,
  formatTimestamp,
  getProcessingDelay,
  determinePaymentSuccess,
  getPaymentErrorDetails,
};

const pool = require('../config/database');
const { formatTimestamp } = require('../utils/helpers');

/**
 * Get merchant by API key and secret
 */
const getMerchantByCredentials = async (apiKey, apiSecret) => {
  const result = await pool.query(
    'SELECT * FROM merchants WHERE api_key = $1 AND api_secret = $2',
    [apiKey, apiSecret]
  );
  return result.rows[0] || null;
};

/**
 * Get merchant by ID
 */
const getMerchantById = async (merchantId) => {
  const result = await pool.query(
    'SELECT * FROM merchants WHERE id = $1',
    [merchantId]
  );
  return result.rows[0] || null;
};

/**
 * Get test merchant
 */
const getTestMerchant = async () => {
  const result = await pool.query(
    'SELECT * FROM merchants WHERE email = $1',
    ['test@example.com']
  );
  return result.rows[0] || null;
};

/**
 * Get all merchants (admin)
 */
const getAllMerchants = async () => {
  const result = await pool.query('SELECT * FROM merchants ORDER BY created_at DESC');
  return result.rows;
};

module.exports = {
  getMerchantByCredentials,
  getMerchantById,
  getTestMerchant,
  getAllMerchants,
};

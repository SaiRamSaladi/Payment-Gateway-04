const pool = require('../config/database');

/**
 * Authenticate merchant using API Key and Secret from headers
 */
const authenticateMerchant = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];
    const apiSecret = req.headers['x-api-secret'];

    if (!apiKey || !apiSecret) {
      return res.status(401).json({
        error: {
          code: 'AUTHENTICATION_ERROR',
          description: 'Invalid API credentials',
        },
      });
    }

    // Query database for merchant
    const result = await pool.query(
      'SELECT * FROM merchants WHERE api_key = $1 AND api_secret = $2',
      [apiKey, apiSecret]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: {
          code: 'AUTHENTICATION_ERROR',
          description: 'Invalid API credentials',
        },
      });
    }

    const merchant = result.rows[0];

    if (!merchant.is_active) {
      return res.status(401).json({
        error: {
          code: 'AUTHENTICATION_ERROR',
          description: 'Merchant account is inactive',
        },
      });
    }

    // Attach merchant to request
    req.merchant = merchant;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({
      error: {
        code: 'AUTHENTICATION_ERROR',
        description: 'Invalid API credentials',
      },
    });
  }
};

module.exports = { authenticateMerchant };

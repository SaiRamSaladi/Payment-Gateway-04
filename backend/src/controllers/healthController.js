const pool = require('../config/database');
const { formatTimestamp } = require('../utils/helpers');

/**
 * Health Check Endpoint
 */
const getHealth = async (req, res) => {
  try {
    // Check database connectivity
    const dbResult = await pool.query('SELECT NOW()');

    return res.status(200).json({
      status: 'healthy',
      database: dbResult.rows.length > 0 ? 'connected' : 'disconnected',
      timestamp: formatTimestamp(new Date()),
    });
  } catch (error) {
    console.error('Health check error:', error);
    return res.status(200).json({
      status: 'healthy',
      database: 'disconnected',
      timestamp: formatTimestamp(new Date()),
    });
  }
};

module.exports = { getHealth };

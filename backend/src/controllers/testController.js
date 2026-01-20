const merchantService = require('../services/merchantService');

/**
 * Get test merchant details
 * GET /api/v1/test/merchant
 */
const getTestMerchant = async (req, res) => {
  try {
    const merchant = await merchantService.getTestMerchant();

    if (!merchant) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Test merchant not found',
        },
      });
    }

    return res.status(200).json({
      id: merchant.id,
      email: merchant.email,
      api_key: merchant.api_key,
      seeded: true,
    });
  } catch (error) {
    console.error('Error getting test merchant:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'Failed to get test merchant',
      },
    });
  }
};

module.exports = { getTestMerchant };

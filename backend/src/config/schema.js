const pool = require('./database');

const initializeDatabase = async () => {
  let retries = 5;
  let lastError;
  
  while (retries > 0) {
    try {
      // Create extensions if needed
      await pool.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');

      // Create merchants table
      await pool.query(`
        CREATE TABLE IF NOT EXISTS merchants (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        api_key VARCHAR(64) UNIQUE NOT NULL,
        api_secret VARCHAR(64) NOT NULL,
        webhook_url TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create orders table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(64) PRIMARY KEY,
        merchant_id UUID NOT NULL REFERENCES merchants(id),
        amount INTEGER NOT NULL,
        currency VARCHAR(3) DEFAULT 'INR',
        receipt VARCHAR(255),
        notes JSONB,
        status VARCHAR(20) DEFAULT 'created',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create payments table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id VARCHAR(64) PRIMARY KEY,
        order_id VARCHAR(64) NOT NULL REFERENCES orders(id),
        merchant_id UUID NOT NULL REFERENCES merchants(id),
        amount INTEGER NOT NULL,
        currency VARCHAR(3) DEFAULT 'INR',
        method VARCHAR(20) NOT NULL,
        status VARCHAR(20) DEFAULT 'processing',
        vpa VARCHAR(255),
        card_network VARCHAR(20),
        card_last4 VARCHAR(4),
        error_code VARCHAR(50),
        error_description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_orders_merchant_id ON orders(merchant_id)
    `);
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id)
    `);
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status)
    `);

    console.log('Database schema initialized successfully');

    // Seed test merchant
    const testMerchantId = '550e8400-e29b-41d4-a716-446655440000';
    const testEmail = 'test@example.com';
    const testApiKey = 'key_test_abc123';
    const testApiSecret = 'secret_test_xyz789';

    // Check if test merchant already exists
    const result = await pool.query(
      'SELECT id FROM merchants WHERE email = $1',
      [testEmail]
    );

    if (result.rows.length === 0) {
      // Insert test merchant
      await pool.query(
        `INSERT INTO merchants (id, name, email, api_key, api_secret, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [testMerchantId, 'Test Merchant', testEmail, testApiKey, testApiSecret, true]
      );
      console.log('Test merchant seeded successfully');
    } else {
      console.log('Test merchant already exists');
    }

      console.log('Database schema initialized successfully');
      return; // Success - exit retry loop
    } catch (error) {
      lastError = error;
      retries--;
      if (retries > 0) {
        console.log(`Database connection failed, retrying... (${retries} attempts left)`);
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds before retry
      }
    }
  }

  // If we get here, all retries failed
  console.error('Error initializing database after retries:', lastError);
  console.warn('⚠️  Starting server in degraded mode - database operations will fail');
  console.warn('Make sure PostgreSQL is running on localhost:5432');
};

module.exports = { initializeDatabase };

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = ({ merchant, onLogout }) => {
  const [stats, setStats] = useState({
    total_transactions: 0,
    total_amount: 0,
    success_rate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch payments from API
      const response = await axios.get('http://localhost:8000/api/v1/payments', {
        headers: {
          'X-Api-Key': merchant.api_key,
          'X-Api-Secret': merchant.api_secret,
        },
      });

      // Calculate stats from payments
      const payments = response.data || [];
      const totalTransactions = payments.length;
      const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
      const successCount = payments.filter((p) => p.status === 'success').length;
      const successRate = totalTransactions > 0 ? (successCount / totalTransactions) * 100 : 0;

      setStats({
        total_transactions: totalTransactions,
        total_amount: totalAmount,
        success_rate: successRate.toFixed(2),
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
      // Use default values if endpoint doesn't exist yet
      setStats({
        total_transactions: 0,
        total_amount: 0,
        success_rate: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (amount) => {
    // Convert paise to rupees
    const rupees = amount / 100;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(rupees);
  };

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <div className="navbar-brand">Payment Gateway</div>
        <div className="navbar-menu">
          <a href="/dashboard" className="nav-link active">
            Dashboard
          </a>
          <a href="/dashboard/transactions" className="nav-link">
            Transactions
          </a>
          <button className="btn-logout" onClick={onLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <h1>Dashboard</h1>
          <p>Welcome, {merchant.email}</p>
        </header>

        <section data-test-id="dashboard" className="dashboard-section">
          <div data-test-id="api-credentials" className="credentials-card">
            <h2>API Credentials</h2>
            <div className="credential-item">
              <label>API Key</label>
              <div className="credential-value">
                <span data-test-id="api-key" className="api-key-value">
                  {merchant.api_key}
                </span>
                <button
                  className="btn-copy"
                  onClick={() => navigator.clipboard.writeText(merchant.api_key)}
                >
                  Copy
                </button>
              </div>
            </div>

            <div className="credential-item">
              <label>API Secret</label>
              <div className="credential-value">
                <span data-test-id="api-secret" className="api-secret-value">
                  {merchant.api_secret}
                </span>
                <button
                  className="btn-copy"
                  onClick={() => navigator.clipboard.writeText(merchant.api_secret)}
                >
                  Copy
                </button>
              </div>
            </div>
          </div>

          <div data-test-id="stats-container" className="stats-container">
            <div className="stat-card">
              <div className="stat-label">Total Transactions</div>
              <div data-test-id="total-transactions" className="stat-value">
                {loading ? 'Loading...' : stats.total_transactions}
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Total Amount</div>
              <div data-test-id="total-amount" className="stat-value">
                {loading ? 'Loading...' : formatAmount(stats.total_amount)}
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Success Rate</div>
              <div data-test-id="success-rate" className="stat-value">
                {loading ? 'Loading...' : `${stats.success_rate}%`}
              </div>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}
        </section>

        <section className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <a href="/dashboard/transactions" className="btn-action">
              View Transactions
            </a>
            <a href="http://localhost:3001/checkout?order_id=order_123" className="btn-action secondary">
              Test Checkout
            </a>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Transactions.css';

const Transactions = ({ merchant, onLogout }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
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

      setTransactions(response.data || []);
    } catch (err) {
      console.error('Error fetching transactions:', err);
      setTransactions([]);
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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getStatusBadge = (status) => {
    let className = 'status-badge ';
    switch (status) {
      case 'success':
        className += 'status-success';
        break;
      case 'processing':
        className += 'status-processing';
        break;
      case 'failed':
        className += 'status-failed';
        break;
      default:
        className += 'status-default';
    }
    return className;
  };

  return (
    <div className="transactions-container">
      <nav className="navbar">
        <div className="navbar-brand">Payment Gateway</div>
        <div className="navbar-menu">
          <a href="/dashboard" className="nav-link">
            Dashboard
          </a>
          <a href="/dashboard/transactions" className="nav-link active">
            Transactions
          </a>
          <button className="btn-logout" onClick={onLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="transactions-content">
        <header className="transactions-header">
          <h1>Transactions</h1>
          <button className="btn-refresh" onClick={fetchTransactions} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </header>

        {error && <div className="error-message">{error}</div>}

        <div className="table-container">
          <table data-test-id="transactions-table" className="transactions-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Order ID</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="loading-cell">
                    Loading transactions...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-cell">
                    No transactions found
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr key={transaction.id} data-test-id="transaction-row" data-payment-id={transaction.id}>
                    <td data-test-id="payment-id" className="payment-id">
                      {transaction.id}
                    </td>
                    <td data-test-id="order-id" className="order-id">
                      {transaction.order_id}
                    </td>
                    <td data-test-id="amount" className="amount">
                      {formatAmount(transaction.amount)}
                    </td>
                    <td data-test-id="method" className="method">
                      <span className="method-badge">{transaction.method.toUpperCase()}</span>
                    </td>
                    <td data-test-id="status" className="status">
                      <span className={getStatusBadge(transaction.status)}>
                        {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                      </span>
                    </td>
                    <td data-test-id="created-at" className="created-at">
                      {formatDate(transaction.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default Transactions;

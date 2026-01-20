import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Checkout.css';

const Checkout = () => {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [state, setState] = useState('initial'); // initial, processing, success, error
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState('');

  // Form states
  const [upiData, setUpiData] = useState({ vpa: '' });
  const [cardData, setCardData] = useState({
    number: '',
    expiry_month: '',
    expiry_year: '',
    cvv: '',
    holder_name: '',
  });

  useEffect(() => {
    // Get order_id from URL query params
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('order_id');

    if (orderId) {
      setOrderId(orderId);
      fetchOrderDetails(orderId);
    } else {
      setError('Order ID not provided');
      setLoading(false);
    }
  }, []);

  const fetchOrderDetails = async (orderId) => {
    try {
      const response = await axios.get(`http://localhost:8000/api/v1/orders/${orderId}/public`);
      setOrder(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching order:', err);
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (amount) => {
    const rupees = amount / 100;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(rupees);
  };

  const handleUpiSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);
    setState('processing');

    try {
      const response = await axios.post('http://localhost:8000/api/v1/payments/public', {
        order_id: orderId,
        method: 'upi',
        vpa: upiData.vpa,
      });

      setPayment(response.data);

      // Poll for payment status
      pollPaymentStatus(response.data.id);
    } catch (err) {
      console.error('Error creating payment:', err);
      setError(err.response?.data?.error?.description || 'Failed to create payment');
      setState('error');
      setProcessing(false);
    }
  };

  const handleCardSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);
    setState('processing');

    try {
      const [month, year] = cardData.expiry_month.split('/');
      const response = await axios.post('http://localhost:8000/api/v1/payments/public', {
        order_id: orderId,
        method: 'card',
        card: {
          number: cardData.number,
          expiry_month: month,
          expiry_year: year,
          cvv: cardData.cvv,
          holder_name: cardData.holder_name,
        },
      });

      setPayment(response.data);

      // Poll for payment status
      pollPaymentStatus(response.data.id);
    } catch (err) {
      console.error('Error creating payment:', err);
      setError(err.response?.data?.error?.description || 'Failed to create payment');
      setState('error');
      setProcessing(false);
    }
  };

  const pollPaymentStatus = async (paymentId) => {
    let attempts = 0;
    const maxAttempts = 30; // 30 * 2 seconds = 60 seconds max

    const poll = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/api/v1/payments/${paymentId}/public`);
        const paymentStatus = response.data.status;

        if (paymentStatus === 'success') {
          setPayment(response.data);
          setState('success');
          setProcessing(false);
        } else if (paymentStatus === 'failed') {
          setPayment(response.data);
          setError(response.data.error_description || 'Payment failed');
          setState('error');
          setProcessing(false);
        } else if (paymentStatus === 'processing' && attempts < maxAttempts) {
          attempts++;
          setTimeout(poll, 2000);
        } else if (attempts >= maxAttempts) {
          setError('Payment processing timeout');
          setState('error');
          setProcessing(false);
        }
      } catch (err) {
        console.error('Error polling payment status:', err);
      }
    };

    poll();
  };

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\s/g, '');
    // Add spaces every 4 digits
    value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardData({ ...cardData, number: value });
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    setCardData({ ...cardData, expiry_month: value });
  };

  const handleRetry = () => {
    setError('');
    setState('initial');
    setProcessing(false);
    setPayment(null);
    setUpiData({ vpa: '' });
    setCardData({
      number: '',
      expiry_month: '',
      expiry_year: '',
      cvv: '',
      holder_name: '',
    });
  };

  if (loading) {
    return (
      <div data-test-id="checkout-container" className="checkout-container loading">
        <div className="spinner"></div>
        <p>Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div data-test-id="checkout-container" className="checkout-container error">
        <div className="error-box">
          <h2>Error</h2>
          <p>{error || 'Failed to load order'}</p>
        </div>
      </div>
    );
  }

  return (
    <div data-test-id="checkout-container" className="checkout-container">
      <div className="checkout-card">
        {state === 'initial' && (
          <>
            <div data-test-id="order-summary" className="order-summary">
              <h2>Complete Payment</h2>
              <div className="order-details">
                <div className="detail-row">
                  <span>Amount:</span>
                  <span data-test-id="order-amount" className="amount-value">
                    {formatAmount(order.amount)}
                  </span>
                </div>
                <div className="detail-row">
                  <span>Order ID:</span>
                  <span data-test-id="order-id" className="order-id-value">
                    {order.id}
                  </span>
                </div>
              </div>
            </div>

            <div data-test-id="payment-methods" className="payment-methods">
              <button
                data-test-id="method-upi"
                data-method="upi"
                className={`method-btn ${selectedMethod === 'upi' ? 'active' : ''}`}
                onClick={() => setSelectedMethod('upi')}
              >
                <div className="method-icon">📱</div>
                <div className="method-name">UPI</div>
              </button>
              <button
                data-test-id="method-card"
                data-method="card"
                className={`method-btn ${selectedMethod === 'card' ? 'active' : ''}`}
                onClick={() => setSelectedMethod('card')}
              >
                <div className="method-icon">💳</div>
                <div className="method-name">Card</div>
              </button>
            </div>

            {selectedMethod === 'upi' && (
              <form data-test-id="upi-form" onSubmit={handleUpiSubmit} className="payment-form">
                <div className="form-group">
                  <label htmlFor="vpa">Virtual Payment Address</label>
                  <input
                    id="vpa"
                    data-test-id="vpa-input"
                    type="text"
                    placeholder="username@bank"
                    value={upiData.vpa}
                    onChange={(e) => setUpiData({ ...upiData, vpa: e.target.value })}
                    required
                  />
                </div>
                {error && <div className="form-error">{error}</div>}
                <button data-test-id="pay-button" type="submit" className="btn-pay">
                  Pay {formatAmount(order.amount)}
                </button>
              </form>
            )}

            {selectedMethod === 'card' && (
              <form data-test-id="card-form" onSubmit={handleCardSubmit} className="payment-form">
                <div className="form-group">
                  <label htmlFor="card-number">Card Number</label>
                  <input
                    id="card-number"
                    data-test-id="card-number-input"
                    type="text"
                    placeholder="Card Number"
                    value={cardData.number}
                    onChange={handleCardNumberChange}
                    maxLength="19"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="expiry">Expiry (MM/YY)</label>
                    <input
                      id="expiry"
                      data-test-id="expiry-input"
                      type="text"
                      placeholder="MM/YY"
                      value={cardData.expiry_month}
                      onChange={handleExpiryChange}
                      maxLength="5"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="cvv">CVV</label>
                    <input
                      id="cvv"
                      data-test-id="cvv-input"
                      type="text"
                      placeholder="CVV"
                      value={cardData.cvv}
                      onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                      maxLength="4"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="holder">Name on Card</label>
                  <input
                    id="holder"
                    data-test-id="cardholder-name-input"
                    type="text"
                    placeholder="Name on Card"
                    value={cardData.holder_name}
                    onChange={(e) => setCardData({ ...cardData, holder_name: e.target.value })}
                    required
                  />
                </div>

                {error && <div className="form-error">{error}</div>}
                <button data-test-id="pay-button" type="submit" className="btn-pay">
                  Pay {formatAmount(order.amount)}
                </button>
              </form>
            )}
          </>
        )}

        {state === 'processing' && (
          <div data-test-id="processing-state" className="processing-state">
            <div className="spinner-large"></div>
            <span data-test-id="processing-message" className="processing-message">
              Processing payment...
            </span>
          </div>
        )}

        {state === 'success' && (
          <div data-test-id="success-state" className="success-state">
            <div className="success-icon">✓</div>
            <h2>Payment Successful!</h2>
            <div className="success-details">
              <div className="detail-row">
                <span>Payment ID:</span>
                <span data-test-id="payment-id" className="payment-id-value">
                  {payment?.id}
                </span>
              </div>
            </div>
            <span data-test-id="success-message" className="success-message">
              Your payment has been processed successfully
            </span>
          </div>
        )}

        {state === 'error' && (
          <div data-test-id="error-state" className="error-state">
            <div className="error-icon">✕</div>
            <h2>Payment Failed</h2>
            <span data-test-id="error-message" className="error-message-text">
              {error || 'Payment could not be processed'}
            </span>
            <button data-test-id="retry-button" className="btn-retry" onClick={handleRetry}>
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;

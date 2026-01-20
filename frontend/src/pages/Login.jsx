import React, { useState } from 'react';
import './Login.css';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // For Deliverable 1, use test merchant credentials
    if (email === 'test@example.com') {
      onLogin({
        email: email,
        api_key: 'key_test_abc123',
        api_secret: 'secret_test_xyz789',
      });
    } else {
      setError('Invalid credentials. Use test@example.com to login.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Payment Gateway</h1>
        <p className="subtitle">Merchant Dashboard</p>

        <form data-test-id="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              data-test-id="email-input"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              data-test-id="password-input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button data-test-id="login-button" type="submit" className="btn-submit">
            Login
          </button>
        </form>

        <div className="test-info">
          <p><strong>Demo Credentials:</strong></p>
          <p>Email: test@example.com</p>
          <p>Password: Any password</p>
        </div>
      </div>
    </div>
  );
};

export default Login;

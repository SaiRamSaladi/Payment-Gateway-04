import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import './App.css';

function App() {
  const [merchant, setMerchant] = useState(() => {
    const stored = localStorage.getItem('merchant');
    return stored ? JSON.parse(stored) : null;
  });

  const handleLogin = (merchantData) => {
    setMerchant(merchantData);
    localStorage.setItem('merchant', JSON.stringify(merchantData));
  };

  const handleLogout = () => {
    setMerchant(null);
    localStorage.removeItem('merchant');
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route
          path="/dashboard"
          element={merchant ? <Dashboard merchant={merchant} onLogout={handleLogout} /> : <Navigate to="/login" />}
        />
        <Route
          path="/dashboard/transactions"
          element={merchant ? <Transactions merchant={merchant} onLogout={handleLogout} /> : <Navigate to="/login" />}
        />
        <Route path="*" element={<Navigate to={merchant ? '/dashboard' : '/login'} />} />
      </Routes>
    </Router>
  );
}

export default App;

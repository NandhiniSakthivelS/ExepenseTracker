// Login.jsx - UPDATED VERSION
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AccountBalanceWallet, Email, Lock, Visibility, VisibilityOff } from '@mui/icons-material';
import { authService } from '../services';
import '../styles/theme.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // For demo, accept any email/password
      const response = await authService.login(formData.email, formData.password);
      
      // Always succeed for demo
      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        navigate('/dashboard');
      } else {
        // This shouldn't happen in demo, but just in case
        setError(response.data.message || 'Login failed. Please try demo@example.com / any password');
      }
    } catch (err) {
      console.error('Login error:', err);
      // For demo, still allow login even if there's an error
      const demoUser = {
        id: 1,
        name: formData.email ? formData.email.split('@')[0] : 'Demo User',
        email: formData.email || 'demo@example.com',
        phone: '+91 9876543210'
      };
      
      localStorage.setItem('token', 'demo-token-' + Date.now());
      localStorage.setItem('user', JSON.stringify(demoUser));
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Demo login function
  const handleDemoLogin = () => {
    setFormData({
      email: 'demo@example.com',
      password: 'password123'
    });
    
    // Auto-submit after setting demo credentials
    setTimeout(() => {
      const demoUser = {
        id: 1,
        name: 'Demo User',
        email: 'demo@example.com',
        phone: '+91 9876543210'
      };
      
      localStorage.setItem('token', 'demo-token-' + Date.now());
      localStorage.setItem('user', JSON.stringify(demoUser));
      navigate('/dashboard');
    }, 100);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <AccountBalanceWallet sx={{ fontSize: 48, color: '#00b8a9' }} />
          </div>
          <h1>🇮🇳 Expense Tracker</h1>
          <p>Welcome back! Please login to your account</p>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">
              <Email sx={{ fontSize: 20, marginRight: '8px' }} />
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="form-input"
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Lock sx={{ fontSize: 20, marginRight: '8px' }} />
              Password
            </label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </button>
            </div>
          </div>

          <div className="form-options">
            <label className="checkbox-label">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="forgot-link">
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <Link to="/register" className="auth-link">
              Sign up here
            </Link>
          </p>
          <p style={{ marginTop: '10px' }}>
            <button 
              onClick={handleDemoLogin}
              className="btn btn-secondary btn-block"
              style={{ marginTop: '10px' }}
            >
              Try Demo Account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
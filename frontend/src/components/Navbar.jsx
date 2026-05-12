import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { AccountBalanceWallet, CalendarToday, Notifications, Brightness4, Brightness7, Menu as MenuIcon } from '@mui/icons-material';
import { analyticsService } from '../services';

import { useCurrency } from '../hooks/useCurrency';
import { useTheme } from '../contexts/ThemeContext';
import '../styles/theme.css';

const Navbar = ({ onMobileMenuToggle = () => {} }) => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { formatCurrency } = useCurrency();
  const [balance, setBalance] = useState(0);
  const [currentDate] = useState(new Date());
  const [user, setUser] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    const fetchBalance = async () => {
      try {
        const response = await analyticsService.getCurrentBalance();
        setBalance(response.data.balance || 0);
      } catch (error) {
        console.error('Error fetching balance:', error);
      }
    };
    
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        setUser(JSON.parse(userStr));
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
    
    fetchBalance();

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-content">
        {isMobile && (
          <button
            className="mobile-menu-toggle"
            onClick={onMobileMenuToggle}
            title="Toggle Menu"
          >
            <MenuIcon />
          </button>
        )}

        <div className="navbar-brand">
          <div className="brand-logo">
            <AccountBalanceWallet sx={{ fontSize: 32, color: '#00b8a9' }} />
            <div>
              <h1>🇮🇳 Expense Tracker</h1>
              <p className="navbar-subtitle">Track your finances in Indian Rupees</p>
            </div>
          </div>
          {!isMobile && (
            <div className="current-date">
              <CalendarToday sx={{ fontSize: 16, marginRight: '8px' }} />
              {format(currentDate, 'EEEE, MMMM do, yyyy')}
            </div>
          )}
        </div>

        <div className="navbar-actions">
          <button
            onClick={toggleTheme}
            className="theme-toggle-btn"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Brightness7 /> : <Brightness4 />}
            {!isMobile && (isDarkMode ? 'Light' : 'Dark')}
          </button>

          <div className="balance-display">
            <div className="balance-label">Available Balance</div>
              {formatCurrency(balance)}
          </div>

          {!isMobile && user && (
            <div className="user-profile">
              <div className="user-avatar">
                <span>{user?.name?.charAt(0).toUpperCase() || '👤'}</span>
              </div>
              <div className="user-info">
                <span className="user-name">Welcome, {user?.name || 'User'}</span>
                <span className="user-email">{user?.email || ''}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Dashboard as DashboardIcon,
  TrendingUp as IncomeIcon,
  TrendingDown as ExpenseIcon,
  Analytics as AnalyticsIcon,
  AddCircle as AddIcon,
  History as HistoryIcon,
  Settings as SettingsIcon,
  AccountBalanceWallet as WalletIcon,
  Receipt as ReceiptIcon,
  Report as ReportIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import '../styles/theme.css';

const Sidebar = ({ isMobileMenuOpen = false, onCloseMobileMenu = () => {} }) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleNavClick = () => {
    if (isMobile && onCloseMobileMenu) {
      onCloseMobileMenu();
    }
  };

  const menuItems = [
    { path: '/dashboard', icon: <DashboardIcon />, label: 'Dashboard' },
    { path: '/incomes', icon: <IncomeIcon />, label: 'Incomes' },
    { path: '/expenses', icon: <ExpenseIcon />, label: 'Expenses' },
    { path: '/add-income', icon: <AddIcon />, label: 'Add Income' },
    { path: '/add-expense', icon: <AddIcon />, label: 'Add Expense' },
    { path: '/analytics', icon: <AnalyticsIcon />, label: 'Analytics' },
    { path: '/history', icon: <HistoryIcon />, label: 'History' },
    { path: '/profile', icon: <PersonIcon />, label: 'Profile' },
    { path: '/settings', icon: <SettingsIcon />, label: 'Settings' },
  ];

  return (
    <aside className={`sidebar ${isMobile && !isMobileMenuOpen ? 'mobile-hidden' : ''}`}>
      <div className="sidebar-header">
        <WalletIcon sx={{ fontSize: 28, marginRight: '10px' }} />
        <h2>Expense Manager</h2>
      </div>
      
      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
                onClick={handleNavClick}
              >
                <span className="sidebar-icon">{item.icon}</span>
                <span className="sidebar-label">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="sidebar-footer">
        <div className="quick-stats">
          <p style={{ color: 'var(--gray)', fontSize: '0.85rem', textAlign: 'center', padding: '10px' }}>
            Track your expenses efficiently
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
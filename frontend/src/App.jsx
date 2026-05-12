// App.jsx - SIMPLEST VERSION
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { SettingsProvider } from './contexts/SettingsContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import IncomeList from './pages/IncomeList';
import ExpenseList from './pages/ExpenseList';
import AddIncome from './pages/AddIncome';
import AddExpense from './pages/AddExpense';
import Analytics from './pages/Analytics';
import TransactionHistory from './pages/TransactionHistory';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import './styles/theme.css';

const App = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Layout wrapper component
  const Layout = () => {
    return (
      <div className="main-layout">
        <Sidebar 
          isMobileMenuOpen={isMobileMenuOpen}
          onCloseMobileMenu={closeMobileMenu}
        />
        <div className="main-content">
          <Navbar onMobileMenuToggle={toggleMobileMenu} />
          <div className="content-wrapper">
            <Outlet /> {/* This renders the child routes */}
          </div>
        </div>
      </div>
    );
  };

  return (
    <Router>
      <ThemeProvider>
        <SettingsProvider>
          <div className="app-container">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected Routes with Layout */}
              <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/incomes" element={<IncomeList />} />
                <Route path="/expenses" element={<ExpenseList />} />
                <Route path="/add-income" element={<AddIncome />} />
                <Route path="/add-expense" element={<AddExpense />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/history" element={<TransactionHistory />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
              
              {/* Catch all route */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </SettingsProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;
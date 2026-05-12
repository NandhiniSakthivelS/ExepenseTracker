// ProtectedRoute.jsx - UPDATED
import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  
  // For demo purposes, if no token exists, create a demo token
  if (!token) {
    const demoToken = 'demo-token-' + Date.now();
    localStorage.setItem('token', demoToken);
    
    // Create demo user if not exists
    const user = localStorage.getItem('user');
    if (!user) {
      const demoUser = {
        id: 1,
        name: 'Demo User',
        email: 'demo@example.com',
        phone: '+91 9876543210',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('user', JSON.stringify(demoUser));
    }
    
    // Return children instead of redirecting for demo
    return children;
  }

  return children;
};

export default ProtectedRoute;

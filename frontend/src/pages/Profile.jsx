import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Person, 
  Email, 
  Phone, 
  Lock, 
  Save, 
  Logout, 
  Edit,
  Visibility,
  VisibilityOff,
  Home
} from '@mui/icons-material';
import '../styles/theme.css';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Load user data immediately
    loadUserData();
  }, []);

  // Function to get user data from localStorage
  const loadUserData = () => {
    console.log('Loading user data from localStorage...');
    
    try {
      // Try to get user from localStorage
      const userStr = localStorage.getItem('user');
      console.log('Raw user string from localStorage:', userStr);
      
      let userData = null;
      
      if (userStr) {
        try {
          userData = JSON.parse(userStr);
          console.log('Parsed user data:', userData);
        } catch (parseError) {
          console.error('Error parsing user JSON:', parseError);
        }
      }
      
      // If no user in localStorage, create a demo user
      if (!userData) {
        console.log('No user found in localStorage, creating demo user...');
        userData = {
          id: 1,
          name: 'Demo User',
          email: 'demo@example.com',
          phone: '+91 9876543210',
          createdAt: new Date().toISOString()
        };
        
        // Save demo user to localStorage
        localStorage.setItem('user', JSON.stringify(userData));
      }
      
      // Set user state
      setUser(userData);
      
      // Set form data
      setFormData({
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
        password: '',
        confirmPassword: ''
      });
      
      console.log('User data set successfully:', userData);
      
    } catch (error) {
      console.error('Error loading user data:', error);
      
      // Create a fallback user
      const fallbackUser = {
        id: 1,
        name: 'Fallback User',
        email: 'user@example.com',
        phone: '+91 0000000000'
      };
      
      setUser(fallbackUser);
      setFormData({
        name: fallbackUser.name,
        email: fallbackUser.email,
        phone: fallbackUser.phone,
        password: '',
        confirmPassword: ''
      });
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }

    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (formData.password) {
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }
    }

    setSaving(true);

    try {
      // Create updated user object
      const updatedUser = {
        ...user,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        updatedAt: new Date().toISOString()
      };

      // Save to localStorage
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      // Update state
      setUser(updatedUser);
      
      setSuccess('Profile updated successfully!');
      setEditMode(false);
      setFormData(prev => ({ 
        ...prev, 
        password: '', 
        confirmPassword: '' 
      }));
      
      // Show success message for 3 seconds
      setTimeout(() => {
        setSuccess('');
      }, 3000);
      
    } catch (err) {
      console.error('Update error:', err);
      setError('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  const handleCancel = () => {
    setEditMode(false);
    setError('');
    setSuccess('');
    // Reload original user data
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        password: '',
        confirmPassword: ''
      });
    }
  };

  // If still loading (though we set loading to false immediately)
  if (!user) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="page-header">
        <div>
          <h1>
            <Person /> User Profile
          </h1>
          <p>Manage your account information and preferences</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-secondary" 
            onClick={() => navigate('/dashboard')}
            style={{ marginRight: '10px' }}
          >
            <Home /> Dashboard
          </button>
          <button className="btn btn-secondary" onClick={handleLogout}>
            <Logout /> Logout
          </button>
        </div>
      </div>

      <div className="profile-container">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Profile Information</h2>
            {!editMode ? (
              <button className="btn btn-primary" onClick={() => setEditMode(true)}>
                <Edit /> Edit Profile
              </button>
            ) : (
              <button className="btn btn-secondary" onClick={handleCancel}>
                Cancel Edit
              </button>
            )}
          </div>

          <div className="card-content">
            {error && (
              <div className="alert alert-error">
                <strong>Error:</strong> {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success">
                <strong>Success:</strong> {success}
              </div>
            )}

            <div className="profile-avatar-section">
              <div className="profile-avatar">
                <span className="avatar-text">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </span>
              </div>
              <h3>{user.name || 'User'}</h3>
              <p className="user-email">{user.email || 'No email provided'}</p>
              <p className="user-id">User ID: {user.id || 'N/A'}</p>
            </div>

            <form onSubmit={handleSubmit} className="profile-form">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">
                    <Person sx={{ fontSize: 20, marginRight: '8px' }} />
                    Full Name
                  </label>
                  {editMode ? (
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="form-input"
                      required
                      placeholder="Enter your full name"
                    />
                  ) : (
                    <div className="form-display">
                      <strong>{user.name || 'Not provided'}</strong>
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Email sx={{ fontSize: 20, marginRight: '8px' }} />
                    Email Address
                  </label>
                  {editMode ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="form-input"
                      required
                      placeholder="Enter your email"
                    />
                  ) : (
                    <div className="form-display">
                      <strong>{user.email || 'Not provided'}</strong>
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Phone sx={{ fontSize: 20, marginRight: '8px' }} />
                    Phone Number
                  </label>
                  {editMode ? (
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Enter your phone number"
                    />
                  ) : (
                    <div className="form-display">
                      <strong>{user.phone || 'Not provided'}</strong>
                    </div>
                  )}
                </div>
              </div>

              {editMode && (
                <>
                  <div className="password-section">
                    <h3 className="section-title">Change Password</h3>
                    <p className="section-subtitle">Leave blank to keep current password</p>
                    
                    <div className="form-grid">
                      <div className="form-group">
                        <label className="form-label">
                          <Lock sx={{ fontSize: 20, marginRight: '8px' }} />
                          New Password
                        </label>
                        <div className="password-input-wrapper">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="form-input"
                            placeholder="Enter new password"
                          />
                          <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </button>
                        </div>
                        <div className="form-hint">Minimum 6 characters</div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          <Lock sx={{ fontSize: 20, marginRight: '8px' }} />
                          Confirm Password
                        </label>
                        <div className="password-input-wrapper">
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            className="form-input"
                            placeholder="Confirm new password"
                          />
                          <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="form-actions">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <div className="spinner-small"></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save /> Save Changes
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleCancel}
                      disabled={saving}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>

        {/* Additional Info Card */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Account Information</h2>
          </div>
          <div className="card-content">
            <div className="info-grid">
              <div className="info-item">
                <div className="info-label">Account Created</div>
                <div className="info-value">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </div>
              </div>
              <div className="info-item">
                <div className="info-label">Last Updated</div>
                <div className="info-value">
                  {user.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'Never'}
                </div>
              </div>
              <div className="info-item">
                <div className="info-label">Account Status</div>
                <div className="info-value status-active">Active</div>
              </div>
              <div className="info-item">
                <div className="info-label">Member Since</div>
                <div className="info-value">
                  {user.createdAt ? new Date(user.createdAt).getFullYear() : 'N/A'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
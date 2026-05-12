// contexts/SettingsContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const defaultSettings = {
  dateFormat: 'DD/MM/YYYY',
  currency: 'INR',
  notifications: {
    expenseAlerts: true,
    budgetReminders: true,
    weeklyReports: false,
    monthlySummary: true
  },
  exportFormat: 'csv',
  theme: 'light'
};

const SettingsContext = createContext();

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load settings from localStorage
    const loadSettings = () => {
      try {
        const savedSettings = localStorage.getItem('expenseTrackerSettings');
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          setSettings({ ...defaultSettings, ...parsed });
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  const updateSettings = (newSettings) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem('expenseTrackerSettings', JSON.stringify(updated));
      } catch (error) {
        console.error('Error saving settings:', error);
      }
      return updated;
    });
  };

  const updateNotificationSetting = (key, value) => {
    updateSettings({
      notifications: {
        ...settings.notifications,
        [key]: value
      }
    });
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    try {
      localStorage.removeItem('expenseTrackerSettings');
    } catch (error) {
      console.error('Error resetting settings:', error);
    }
  };

  return (
    <SettingsContext.Provider value={{
      settings,
      updateSettings,
      updateNotificationSetting,
      resetSettings,
      isLoading
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export default SettingsContext;
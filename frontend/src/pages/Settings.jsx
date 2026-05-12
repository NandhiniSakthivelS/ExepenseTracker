import React, { useState } from 'react';
import {
  Switch,
  Select,
  MenuItem,
  Button,
  Snackbar,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Alert,
  Box,
  Typography,
  Divider,
  FormControl,
  InputLabel,
  Card,
  CardContent
} from '@mui/material';
import {
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  CurrencyRupee as CurrencyIcon,
  DateRange as DateIcon,
  Notifications as NotificationIcon,
  Download as DownloadIcon,
  Restore as ResetIcon,
  PictureAsPdf as PdfIcon,
  InsertDriveFile as CsvIcon,
  DataObject as JsonIcon,
  Settings as SettingsIcon,
  NotificationsActive as NotificationsActiveIcon,
  CloudDownload as CloudDownloadIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import { useSettings } from '../contexts/SettingsContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { format } from 'date-fns';

const Settings = () => {
  const { settings, updateSettings, resetSettings } = useSettings();
  const { isDarkMode, toggleTheme } = useThemeContext();
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [exporting, setExporting] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleNotificationChange = (type) => (event) => {
    updateSettings({ 
      notifications: {
        ...settings.notifications,
        [type]: event.target.checked 
      }
    });
    showSnackbar('Notification preferences updated!', 'success');
  };

  const handleDateFormatChange = (event) => {
    updateSettings({ dateFormat: event.target.value });
    showSnackbar('Date format updated!', 'success');
  };

  const handleResetSettings = () => setResetDialogOpen(true);
  
  const handleConfirmReset = async () => {
    setLoading(true);
    try {
      resetSettings();
      showSnackbar('Settings reset to defaults!', 'info');
    } catch (error) {
      showSnackbar('Failed to reset settings. Please try again.', 'error');
    } finally {
      setLoading(false);
      setResetDialogOpen(false);
    }
  };

// In Settings.jsx - Replace the handleExport function with this:

const handleExport = async (formatType) => {
  setExporting(true);
  try {
    // Get user data from localStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    // Fetch actual expenses and incomes data
    let expensesData = [];
    let incomesData = [];
    let transactionsData = [];
    
    try {
      // Try to fetch from API
      const [expensesRes, incomesRes] = await Promise.allSettled([
        expenseService.getExpenses(),
        incomeService.getIncomes()
      ]);
      
      if (expensesRes.status === 'fulfilled' && expensesRes.value?.data) {
        expensesData = Array.isArray(expensesRes.value.data) ? expensesRes.value.data : [];
      }
      
      if (incomesRes.status === 'fulfilled' && incomesRes.value?.data) {
        incomesData = Array.isArray(incomesRes.value.data) ? incomesRes.value.data : [];
      }
      
    } catch (error) {
      console.log('Using local data for export:', error.message);
      // Fallback to localStorage or session data
      const localExpenses = localStorage.getItem('expenses');
      const localIncomes = localStorage.getItem('incomes');
      
      if (localExpenses) {
        try {
          expensesData = JSON.parse(localExpenses);
        } catch (e) {}
      }
      
      if (localIncomes) {
        try {
          incomesData = JSON.parse(localIncomes);
        } catch (e) {}
      }
    }
    
    // Combine all transactions
    transactionsData = [
      ...expensesData.map(exp => ({
        ...exp,
        type: 'Expense',
        amount: -Math.abs(exp.amount || 0) // Negative for expenses
      })),
      ...incomesData.map(inc => ({
        ...inc,
        type: 'Income',
        category: inc.source || 'Income'
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Create export data
    const exportData = {
      metadata: {
        exportedAt: new Date().toISOString(),
        format: formatType,
        user: user.name || 'Unknown',
        totalRecords: transactionsData.length,
        totalExpenses: expensesData.reduce((sum, exp) => sum + (exp.amount || 0), 0),
        totalIncome: incomesData.reduce((sum, inc) => sum + (inc.amount || 0), 0),
        netBalance: incomesData.reduce((sum, inc) => sum + (inc.amount || 0), 0) - 
                   expensesData.reduce((sum, exp) => sum + (exp.amount || 0), 0)
      },
      transactions: transactionsData,
      userProfile: user,
      exportSummary: {
        expensesCount: expensesData.length,
        incomeCount: incomesData.length,
        period: `${format(startOfMonth(new Date()), 'dd/MM/yyyy')} - ${format(endOfMonth(new Date()), 'dd/MM/yyyy')}`
      }
    };
    
    let content, mimeType, fileName;
    
    switch(formatType) {
      case 'csv':
        // Create CSV for transactions
        const csvHeaders = ['Date', 'Type', 'Category', 'Amount (₹)', 'Description', 'Payment Method'];
        const csvRows = transactionsData.map(t => [
          t.date || 'N/A',
          t.type || 'N/A',
          t.category || t.source || 'N/A',
          t.amount ? (t.type === 'Expense' ? `-${t.amount}` : t.amount) : '0.00',
          t.description || '',
          t.paymentMethod || 'N/A'
        ]);
        
        // Add summary section
        const summaryRows = [
          [],
          ['EXPORT SUMMARY'],
          ['Total Expenses:', expensesData.length],
          ['Total Income:', incomesData.length],
          ['Total Transactions:', transactionsData.length],
          ['Total Expense Amount:', `₹${expensesData.reduce((sum, exp) => sum + (exp.amount || 0), 0).toFixed(2)}`],
          ['Total Income Amount:', `₹${incomesData.reduce((sum, inc) => sum + (inc.amount || 0), 0).toFixed(2)}`],
          ['Net Balance:', `₹${exportData.metadata.netBalance.toFixed(2)}`],
          ['Export Date:', format(new Date(), 'dd/MM/yyyy HH:mm:ss')]
        ];
        
        content = [
          csvHeaders.join(','),
          ...csvRows.map(row => row.map(cell => `"${cell}"`).join(',')),
          ...summaryRows.map(row => row.join(','))
        ].join('\n');
        
        mimeType = 'text/csv';
        fileName = `expense_tracker_data_${format(new Date(), 'dd-MM-yyyy_HH-mm')}.csv`;
        break;
      
      case 'json':
        content = JSON.stringify(exportData, null, 2);
        mimeType = 'application/json';
        fileName = `expense_tracker_data_${format(new Date(), 'dd-MM-yyyy_HH-mm')}.json`;
        break;
      
      case 'pdf':
        // Create HTML for PDF
        content = `
          <html>
            <head>
              <title>Expense Tracker Data Export</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { color: #2d4059; border-bottom: 2px solid #00b8a9; padding-bottom: 10px; }
                h2 { color: #2d4059; margin-top: 30px; }
                .header-info { background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0; }
                .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
                .info-item { margin: 5px 0; }
                .info-label { font-weight: bold; color: #666; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th { background: #2d4059; color: white; padding: 12px; text-align: left; }
                td { padding: 10px; border-bottom: 1px solid #ddd; }
                tr:nth-child(even) { background: #f9f9f9; }
                .expense-row { color: #ff2e63; }
                .income-row { color: #00b8a9; }
                .summary { background: #e8f5e9; padding: 15px; border-radius: 5px; margin-top: 30px; }
                .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-top: 15px; }
                .summary-item { text-align: center; padding: 10px; background: white; border-radius: 5px; }
                .summary-value { font-size: 1.5em; font-weight: bold; margin: 5px 0; }
                .negative { color: #ff2e63; }
                .positive { color: #00b8a9; }
                @media print {
                  .no-print { display: none; }
                }
              </style>
            </head>
            <body>
              <h1>🇮🇳 Expense Tracker - Data Export</h1>
              
              <div class="header-info">
                <div class="info-grid">
                  <div class="info-item">
                    <span class="info-label">User:</span> ${user.name || 'N/A'}
                  </div>
                  <div class="info-item">
                    <span class="info-label">Email:</span> ${user.email || 'N/A'}
                  </div>
                  <div class="info-item">
                    <span class="info-label">Export Date:</span> ${format(new Date(), 'dd/MM/yyyy HH:mm:ss')}
                  </div>
                  <div class="info-item">
                    <span class="info-label">Total Records:</span> ${transactionsData.length}
                  </div>
                </div>
              </div>
              
              <h2>Transaction History</h2>
              ${transactionsData.length > 0 ? `
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Category</th>
                      <th>Amount (₹)</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${transactionsData.slice(0, 50).map(t => `
                      <tr class="${t.type.toLowerCase()}-row">
                        <td>${t.date || 'N/A'}</td>
                        <td>${t.type || 'N/A'}</td>
                        <td>${t.category || t.source || 'N/A'}</td>
                        <td style="color: ${t.type === 'Expense' ? '#ff2e63' : '#00b8a9'};">
                          ${t.type === 'Expense' ? '-' : ''}₹${(t.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td>${t.description || ''}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
                ${transactionsData.length > 50 ? `<p><em>Showing 50 of ${transactionsData.length} records</em></p>` : ''}
              ` : '<p>No transaction data available.</p>'}
              
              <div class="summary">
                <h2>Financial Summary</h2>
                <div class="summary-grid">
                  <div class="summary-item">
                    <div>Total Expenses</div>
                    <div class="summary-value negative">
                      ₹${expensesData.reduce((sum, exp) => sum + (exp.amount || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div>(${expensesData.length} records)</div>
                  </div>
                  <div class="summary-item">
                    <div>Total Income</div>
                    <div class="summary-value positive">
                      ₹${incomesData.reduce((sum, inc) => sum + (inc.amount || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div>(${incomesData.length} records)</div>
                  </div>
                  <div class="summary-item">
                    <div>Net Balance</div>
                    <div class="summary-value ${exportData.metadata.netBalance >= 0 ? 'positive' : 'negative'}">
                      ₹${exportData.metadata.netBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div>Balance</div>
                  </div>
                </div>
              </div>
              
              <div class="no-print" style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px;">
                <p>Generated by Expense Tracker - ${window.location.origin}</p>
              </div>
              
              <script>
                // Auto-print after a short delay
                setTimeout(() => {
                  window.print();
                  setTimeout(() => {
                    window.close();
                  }, 100);
                }, 500);
              </script>
            </body>
          </html>
        `;
        
        // Open print dialog for PDF
        const printWindow = window.open('', '_blank');
        printWindow.document.write(content);
        printWindow.document.close();
        
        showSnackbar('PDF generated successfully! Opening print dialog...', 'success');
        setExporting(false);
        return;
      
      default:
        throw new Error('Unsupported format');
    }
    
    // Download file
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showSnackbar(`Data exported as ${formatType.toUpperCase()} successfully!`, 'success');
    
  } catch (error) {
    console.error('Export error:', error);
    showSnackbar(`Failed to export data. Please try again.`, 'error');
  } finally {
    setExporting(false);
  }
};

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>
          <SettingsIcon /> Settings
        </h1>
        <p>Manage your application preferences and export data</p>
      </div>

      <div className="settings-section">
        <div className="card">
          <div className="card-header">
            <h3>
              <DateIcon /> Date & Format Settings
            </h3>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label">Date Format</label>
              <select
                value={settings.dateFormat || 'DD/MM/YYYY'}
                onChange={handleDateFormatChange}
                className="form-select"
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2023)</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2023)</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD (2023-12-31)</option>
                <option value="DD MMM YYYY">DD MMM YYYY (31 Dec 2023)</option>
                <option value="DD-MM-YYYY">DD-MM-YYYY (31-12-2023)</option>
              </select>
              <div className="form-hint">
                Current preview: {format(new Date(), 
                  settings.dateFormat === 'DD/MM/YYYY' ? 'dd/MM/yyyy' :
                  settings.dateFormat === 'MM/DD/YYYY' ? 'MM/dd/yyyy' :
                  settings.dateFormat === 'YYYY-MM-DD' ? 'yyyy-MM-dd' :
                  settings.dateFormat === 'DD MMM YYYY' ? 'dd MMM yyyy' :
                  'dd-MM-yyyy'
                )}
              </div>
            </div>

            <div className="control-row">
              <div>
                <div className="control-label">Theme</div>
                <div className="control-text">{isDarkMode ? 'Dark Mode' : 'Light Mode'}</div>
              </div>
              <button 
                className="theme-toggle-btn" 
                onClick={toggleTheme}
              >
                {isDarkMode ? <LightModeIcon /> : <DarkModeIcon />}
                {isDarkMode ? 'Light' : 'Dark'}
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Currency</label>
              <div className="form-display">
                <CurrencyIcon style={{ marginRight: '8px', color: '#FF9933' }} />
                Indian Rupee (₹) - Fixed for Indian users
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="card">
          <div className="card-header">
            <h3>
              <NotificationIcon /> Notifications
            </h3>
          </div>
          <div className="card-body">
            <div className="control-group">
              <div className="control-row">
                <div>
                  <div className="control-label">Expense Alerts</div>
                  <div className="control-text">Get notified when expenses exceed budget</div>
                </div>
                <div className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={settings.notifications.expenseAlerts}
                    onChange={handleNotificationChange('expenseAlerts')}
                  />
                  <span className="toggle-slider"></span>
                </div>
              </div>

              <div className="control-row">
                <div>
                  <div className="control-label">Budget Reminders</div>
                  <div className="control-text">Weekly budget updates</div>
                </div>
                <div className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={settings.notifications.budgetReminders}
                    onChange={handleNotificationChange('budgetReminders')}
                  />
                  <span className="toggle-slider"></span>
                </div>
              </div>

              <div className="control-row">
                <div>
                  <div className="control-label">Weekly Reports</div>
                  <div className="control-text">Financial summaries every week</div>
                </div>
                <div className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={settings.notifications.weeklyReports}
                    onChange={handleNotificationChange('weeklyReports')}
                  />
                  <span className="toggle-slider"></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="card">
          <div className="card-header">
            <h3>
              <DownloadIcon /> Data Export
            </h3>
          </div>
          <div className="card-body">
            <div className="export-options">
              <button 
                className="export-btn" 
                onClick={() => handleExport('csv')}
                disabled={exporting}
              >
                <div className="export-icon">
                  <CsvIcon />
                </div>
                <div className="export-label">CSV</div>
              </button>

              <button 
                className="export-btn" 
                onClick={() => handleExport('json')}
                disabled={exporting}
              >
                <div className="export-icon">
                  <JsonIcon />
                </div>
                <div className="export-label">JSON</div>
              </button>

              <button 
                className="export-btn" 
                onClick={() => handleExport('pdf')}
                disabled={exporting}
              >
                <div className="export-icon">
                  <PdfIcon />
                </div>
                <div className="export-label">PDF</div>
              </button>
            </div>
            
            <div className="form-hint" style={{ marginTop: '15px' }}>
              Export your settings and preferences for backup or migration.
              {exporting && ' Exporting... Please wait.'}
            </div>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="card">
          <div className="card-header">
            <h3>
              <WarningIcon /> Danger Zone
            </h3>
          </div>
          <div className="card-body">
            <p style={{ color: 'var(--gray)', marginBottom: '20px' }}>
              Reset all settings to their default values. This action cannot be undone.
            </p>
            <button 
              className="reset-btn"
              onClick={handleResetSettings}
              disabled={loading}
            >
              <ResetIcon />
              {loading ? 'Resetting...' : 'Reset All Settings'}
            </button>
          </div>
        </div>
      </div>

      {/* Reset Dialog */}
      <Dialog open={resetDialogOpen} onClose={() => setResetDialogOpen(false)}>
        <DialogTitle>Confirm Reset</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to reset all settings to default values? 
            This will reset your date format, notifications, and other preferences.
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialogOpen(false)} color="primary">
            Cancel
          </Button>
          <Button onClick={handleConfirmReset} color="error" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : 'Reset Settings'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default Settings;
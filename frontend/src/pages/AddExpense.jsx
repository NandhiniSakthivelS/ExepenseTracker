// AddExpense.jsx - FIXED WITH PROPER PAYMENT METHOD SUPPORT
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, parseISO } from 'date-fns';
import {
  Save as SaveIcon,
  ArrowBack as BackIcon,
  CurrencyRupee as RupeeIcon,
  Payment as PaymentIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import { expenseService } from '../services';
import { parseCurrencyInput } from '../utils/currencyUtils';
import '../styles/theme.css';

const AddExpense = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    date: new Date(),
    description: '',
    paymentMethod: 'CASH'
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (isEditMode) {
      fetchExpenseData();
    }
  }, [id]);

  const fetchExpenseData = async () => {
    setLoading(true);
    try {
      const response = await expenseService.getExpenseById(id);
      const expense = response.data;
      setFormData({
        category: expense.category || '',
        amount: expense.amount?.toString() || '',
        date: expense.date ? parseISO(expense.date) : new Date(),
        description: expense.description || '',
        paymentMethod: expense.paymentMethod || 'CASH'
      });
    } catch (error) {
      console.error('Error fetching expense:', error);
      alert('Failed to load expense data. Please try again.');
      navigate('/expenses');
    } finally {
      setLoading(false);
    }
  };

  const indianExpenseCategories = [
    'Food & Dining',
    'Groceries',
    'Transportation',
    'Fuel',
    'Rent',
    'EMI',
    'Electricity Bill',
    'Water Bill',
    'Mobile Recharge',
    'Internet Bill',
    'Entertainment',
    'Shopping',
    'Healthcare',
    'Education',
    'Insurance',
    'Tax',
    'Investment',
    'Savings',
    'Donation',
    'Travel',
    'Personal Care',
    'Household',
    'Miscellaneous'
  ];

  const indianPaymentMethods = [
    { value: 'CASH', label: 'Cash' },
    { value: 'UPI', label: 'UPI' },
    { value: 'DEBIT_CARD', label: 'Debit Card' },
    { value: 'CREDIT_CARD', label: 'Credit Card' },
    { value: 'NET_BANKING', label: 'Net Banking' },
    { value: 'CHEQUE', label: 'Cheque' },
    { value: 'DIGITAL_WALLET', label: 'Digital Wallet' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'amount') {
      setFormData(prev => ({
        ...prev,
        [name]: parseCurrencyInput(value)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    setServerError('');
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({ ...prev, date }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.category.trim()) {
      newErrors.category = 'Category is required';
    }
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Valid amount is required';
    }
    
    if (!formData.date) {
      newErrors.date = 'Date is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // Format the data exactly as backend expects
      const expenseData = {
        category: formData.category.trim(),
        amount: parseFloat(formData.amount),
        date: format(formData.date, 'yyyy-MM-dd'),
        description: formData.description.trim(),
        paymentMethod: formData.paymentMethod
      };

      // Log the data being sent for debugging
      console.log('Submitting expense data:', expenseData);

      if (isEditMode) {
        await expenseService.updateExpense(id, expenseData);
        alert('Expense updated successfully!');
      } else {
        await expenseService.createExpense(expenseData);
        alert('Expense added successfully!');
        setFormData({
          category: '',
          amount: '',
          date: new Date(),
          description: '',
          paymentMethod: 'CASH'
        });
      }

      navigate('/expenses');

    } catch (error) {
      console.error('Error saving expense:', error);
      
      // Enhanced error handling with debugging info
      let errorMessage = `Failed to ${isEditMode ? 'update' : 'add'} expense. `;
      
      if (error.response) {
        // Server responded with error
        const { status, data } = error.response;
        console.error('Server response:', data);
        
        if (status === 500) {
          errorMessage += `Server error (500). Please check if payment method "${formData.paymentMethod}" is supported.`;
          // Suggest retrying with CASH if other methods fail
          if (formData.paymentMethod !== 'CASH') {
            errorMessage += ' You can try using CASH payment method for now.';
          }
        } else if (status === 400) {
          errorMessage += 'Bad request. Please check all fields.';
          if (data && data.message) {
            errorMessage += ` Details: ${data.message}`;
          }
        } else if (status === 422) {
          errorMessage += 'Validation error. ';
          if (data && data.errors) {
            const validationErrors = Object.values(data.errors).join(', ');
            errorMessage += validationErrors;
          }
        }
      } else if (error.request) {
        // No response received
        errorMessage += 'No response from server. Please check your connection.';
      } else {
        // Request setup error
        errorMessage += error.message || 'Unknown error occurred.';
      }
      
      setServerError(errorMessage);
      alert(errorMessage);
      
      // If it's a payment method issue, suggest switching to CASH
      if (error.response?.status === 500 && formData.paymentMethod !== 'CASH') {
        const useCash = window.confirm(
          'There seems to be an issue with the selected payment method. ' +
          'Would you like to try saving with CASH payment method instead?'
        );
        
        if (useCash) {
          // Retry with CASH
          const retryData = {
            ...formData,
            paymentMethod: 'CASH'
          };
          setFormData(retryData);
          
          // Wait a moment and retry
          setTimeout(() => {
            handleSubmit(e);
          }, 100);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="page-header">
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>
          <BackIcon /> Back
        </button>
        <h1>
          <PaymentIcon /> {isEditMode ? 'Edit Expense' : 'Add New Expense'}
        </h1>
      </div>

      {serverError && (
        <div className="alert alert-error" style={{ margin: '0 20px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <WarningIcon style={{ marginRight: '10px', marginTop: '2px', flexShrink: 0 }} />
            <div>
              <strong>Error:</strong> {serverError}
              {serverError.includes('500') && (
                <div style={{ marginTop: '8px', fontSize: '0.9em' }}>
                  <strong>Troubleshooting:</strong>
                  <ul style={{ margin: '5px 0 0 20px', padding: 0 }}>
                    <li>Try using "CASH" payment method first</li>
                    <li>Check if backend server is running on port 8090</li>
                    <li>Verify database connection</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="form-container card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={`form-select ${errors.category ? 'error' : ''}`}
            >
              <option value="">Select a category</option>
              {indianExpenseCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && <span className="error-message">{errors.category}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Amount (₹) *</label>
            <div className="input-with-prefix">
              <span className="input-prefix"><RupeeIcon /></span>
              <input
                type="number"
                name="amount"
                value={formData.amount || ''}
                onChange={handleChange}
                className={`form-input ${errors.amount ? 'error' : ''}`}
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>
            {errors.amount && <span className="error-message">{errors.amount}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Date *</label>
            <DatePicker
              selected={formData.date}
              onChange={handleDateChange}
              className={`form-input ${errors.date ? 'error' : ''}`}
              dateFormat="dd/MM/yyyy"
            />
            {errors.date && <span className="error-message">{errors.date}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Payment Method</label>
            <div className="payment-methods-grid">
              {indianPaymentMethods.map(method => (
                <label key={method.value} className={`payment-method ${formData.paymentMethod === method.value ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.value}
                    checked={formData.paymentMethod === method.value}
                    onChange={handleChange}
                    className="radio-input"
                  />
                  <span className="payment-label">{method.label}</span>
                </label>
              ))}
            </div>
            <div className="form-hint" style={{ marginTop: '8px', color: '#666', fontSize: '0.9em' }}>
              If you encounter errors with non-CASH payment methods, please check backend configuration.
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-textarea"
              placeholder="Additional details about this expense..."
              rows="3"
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-danger"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner-small"></div>
                  Saving...
                </>
              ) : (
                <>
                  <SaveIcon /> Save Expense
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <div className="info-card">
        <h3>💡 Payment Method Troubleshooting</h3>
        <ul>
          <li><strong>If UPI/other methods fail:</strong> Try using CASH first</li>
          <li><strong>Backend check:</strong> Ensure server on port 8090 is running</li>
          <li><strong>Database:</strong> Verify paymentMethod column accepts all values</li>
          <li><strong>API validation:</strong> Check backend validation rules</li>
          <li><strong>Temporary workaround:</strong> Use CASH for now, update payment method later</li>
          <li><strong>Debug:</strong> Check browser console for detailed error messages</li>
          <li><strong>Network:</strong> Verify your internet connection is stable</li>
          <li><strong>Support:</strong> Contact admin if issue persists</li>
        </ul>
      </div>
    </div>
  );
};

export default AddExpense;
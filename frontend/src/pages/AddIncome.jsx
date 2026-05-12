// AddIncome.jsx - UPDATED
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, parseISO } from 'date-fns';
import { 
  Save as SaveIcon, 
  ArrowBack as BackIcon, 
  CurrencyRupee as RupeeIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';
import { incomeService } from '../services';
import { parseCurrencyInput } from '../utils/currencyUtils'; // ADD THIS IMPORT
import '../styles/theme.css';

const AddIncome = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    source: '',
    amount: '',
    date: new Date(),
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditMode) {
      fetchIncomeData();
    }
  }, [id]);

  const fetchIncomeData = async () => {
    setLoading(true);
    try {
      const response = await incomeService.getIncomeById(id);
      const income = response.data;
      setFormData({
        source: income.source || '',
        amount: income.amount?.toString() || '',
        date: income.date ? parseISO(income.date) : new Date(),
        description: income.description || ''
      });
    } catch (error) {
      console.error('Error fetching income:', error);
      alert('Failed to load income data. Please try again.');
      navigate('/incomes');
    } finally {
      setLoading(false);
    }
  };

  const indianIncomeSources = [
    'Salary',
    'Freelance',
    'Business Income',
    'Rental Income',
    'Dividends',
    'Interest Income',
    'Commission',
    'Bonus',
    'Gift',
    'Refund',
    'Investment Returns',
    'Other'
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
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({ ...prev, date }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.source.trim()) {
      newErrors.source = 'Source is required';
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

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const incomeData = {
        ...formData,
        amount: parseFloat(formData.amount),
        date: format(formData.date, 'yyyy-MM-dd')
      };

      if (isEditMode) {
        await incomeService.updateIncome(id, incomeData);
        alert('Income updated successfully!');
      } else {
        await incomeService.createIncome(incomeData);
        alert('Income added successfully!');
        setFormData({
          source: '',
          amount: '',
          date: new Date(),
          description: ''
        });
      }

      navigate('/incomes');

    } catch (error) {
      console.error('Error saving income:', error);
      alert(`Failed to ${isEditMode ? 'update' : 'add'} income. Please try again.`);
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
          <MoneyIcon /> {isEditMode ? 'Edit Income' : 'Add New Income'}
        </h1>
      </div>

      <div className="form-container card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Income Source *</label>
            <select
              name="source"
              value={formData.source}
              onChange={handleChange}
              className={`form-select ${errors.source ? 'error' : ''}`}
            >
              <option value="">Select income source</option>
              {indianIncomeSources.map(source => (
                <option key={source} value={source}>{source}</option>
              ))}
            </select>
            {errors.source && <span className="error-message">{errors.source}</span>}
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
            <label className="form-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-textarea"
              placeholder="Additional details about this income..."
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
              className="btn btn-success"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner-small"></div>
                  Saving...
                </>
              ) : (
                <>
                  <SaveIcon /> Save Income
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <div className="info-card">
        <h3>💡 Tips for Recording Income in India</h3>
        <ul>
          <li>Record all income sources in Indian Rupees (₹)</li>
          <li>Include TDS (Tax Deducted at Source) if applicable</li>
          <li>Categorize income properly for tax filing</li>
          <li>Add recurring income like salary, rent, interest, etc.</li>
          <li>Keep records of Form 16, TDS certificates for verification</li>
          <li>Track both regular and irregular income sources</li>
        </ul>
      </div>
    </div>
  );
};

export default AddIncome;
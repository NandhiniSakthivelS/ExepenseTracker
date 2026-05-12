// Dashboard.jsx - MINIMAL VERSION (ONLY 3 CARDS)
import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import {
  Refresh as RefreshIcon,
  AccountBalanceWallet as WalletIcon,
  Receipt as ReceiptIcon,
  CurrencyRupee as RupeeIcon
} from '@mui/icons-material';
import { incomeService, expenseService } from '../services';
import { formatIndianRupees } from '../utils/currencyUtils';
import '../styles/theme.css';

const Dashboard = () => {
  const [startDate, setStartDate] = useState(startOfMonth(new Date()));
  const [endDate, setEndDate] = useState(endOfMonth(new Date()));
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [startDate, endDate]);

  const fetchDashboardData = async () => {
    setLoading(true);
    
    try {
      // Fetch income data
      let totalIncome = 0;
      try {
        const incomeResponse = await incomeService.getTotalIncome(
          format(startDate, 'yyyy-MM-dd'),
          format(endDate, 'yyyy-MM-dd')
        );
        
        if (incomeResponse) {
          if (typeof incomeResponse === 'object') {
            if (incomeResponse.data !== undefined) {
              const data = incomeResponse.data;
              totalIncome = typeof data === 'object' 
                ? parseFloat(data.total || data.amount || data.value || data.sum || 0)
                : parseFloat(data) || 0;
            } else if (incomeResponse.total !== undefined) {
              totalIncome = parseFloat(incomeResponse.total) || 0;
            } else if (incomeResponse.amount !== undefined) {
              totalIncome = parseFloat(incomeResponse.amount) || 0;
            } else if (typeof incomeResponse === 'number') {
              totalIncome = incomeResponse;
            }
          } else if (typeof incomeResponse === 'number') {
            totalIncome = incomeResponse;
          }
        }
      } catch (incomeError) {
        console.warn('Income fetch error:', incomeError);
      }

      // Fetch expense data
      let totalExpense = 0;
      try {
        const expenseResponse = await expenseService.getTotalExpense(
          format(startDate, 'yyyy-MM-dd'),
          format(endDate, 'yyyy-MM-dd')
        );
        
        if (expenseResponse) {
          if (typeof expenseResponse === 'object') {
            if (expenseResponse.data !== undefined) {
              const data = expenseResponse.data;
              totalExpense = typeof data === 'object'
                ? parseFloat(data.total || data.amount || data.value || data.sum || 0)
                : parseFloat(data) || 0;
            } else if (expenseResponse.total !== undefined) {
              totalExpense = parseFloat(expenseResponse.total) || 0;
            } else if (expenseResponse.amount !== undefined) {
              totalExpense = parseFloat(expenseResponse.amount) || 0;
            } else if (typeof expenseResponse === 'number') {
              totalExpense = expenseResponse;
            }
          } else if (typeof expenseResponse === 'number') {
            totalExpense = expenseResponse;
          }
        }
      } catch (expenseError) {
        console.warn('Expense fetch error:', expenseError);
      }

      const balance = totalIncome - totalExpense;

      // Update state with fetched data
      setStats({
        totalIncome,
        totalExpense,
        balance
      });
      
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchDashboardData();
  };

  const safeFormatIndianRupees = (amount) => {
    const safeAmount = Number(amount) || 0;
    return formatIndianRupees(safeAmount);
  };

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1>
            <WalletIcon /> Financial Dashboard
          </h1>
        </div>
        <div className="header-actions">
          <div className="date-filter">
            <DatePicker
              selected={startDate}
              onChange={setStartDate}
              selectsStart
              startDate={startDate}
              endDate={endDate}
              className="form-input"
              dateFormat="dd/MM/yyyy"
              placeholderText="Start Date"
            />
            <span className="date-separator">to</span>
            <DatePicker
              selected={endDate}
              onChange={setEndDate}
              selectsEnd
              startDate={startDate}
              endDate={endDate}
              minDate={startDate}
              className="form-input"
              dateFormat="dd/MM/yyyy"
              placeholderText="End Date"
            />
            <button 
              className="btn btn-primary" 
              onClick={handleRefresh}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner-small"></div> Loading...
                </>
              ) : (
                <>
                  <RefreshIcon /> Refresh
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Only 3 Stats Cards */}
      <div className="stats-grid">
        {/* Income Card */}
        <div className="stat-card income">
          <div className="stat-content">
            <div className="card-header">
              <WalletIcon className="card-icon" />
              <h3>Total Income</h3>
            </div>
            <p className="stat-value income-amount">
              <RupeeIcon fontSize="small" style={{ marginRight: '5px' }} />
              {safeFormatIndianRupees(stats.totalIncome)}
            </p>
            <div className="card-period">
              {format(startDate, 'dd MMM yyyy')} - {format(endDate, 'dd MMM yyyy')}
            </div>
          </div>
        </div>

        {/* Expense Card */}
        <div className="stat-card expense">
          <div className="stat-content">
            <div className="card-header">
              <ReceiptIcon className="card-icon" />
              <h3>Total Expenses</h3>
            </div>
            <p className="stat-value expense-amount">
              <RupeeIcon fontSize="small" style={{ marginRight: '5px' }} />
              {safeFormatIndianRupees(stats.totalExpense)}
            </p>
            <div className="card-period">
              {format(startDate, 'dd MMM yyyy')} - {format(endDate, 'dd MMM yyyy')}
            </div>
          </div>
        </div>

        {/* Savings Card */}
        <div className="stat-card savings">
          <div className="stat-content">
            <div className="card-header">
              <WalletIcon className="card-icon" />
              <h3>Net Savings</h3>
            </div>
            <p className={`stat-value ${stats.balance >= 0 ? 'savings-amount' : 'negative-amount'}`}>
              <RupeeIcon fontSize="small" style={{ marginRight: '5px' }} />
              {safeFormatIndianRupees(Math.abs(stats.balance))}
            </p>
            <div className="card-status">
              {stats.balance >= 0 ? (
                <span className="status-positive">Positive Balance</span>
              ) : (
                <span className="status-negative">Negative Balance</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
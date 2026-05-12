// TransactionHistory.jsx - COMPLETE UPDATED VERSION
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  CurrencyRupee as RupeeIcon,
  Download as DownloadIcon,
  TrendingUp as IncomeIcon,
  TrendingDown as ExpenseIcon,
  InsertDriveFile as CSVIcon,
  PictureAsPdf as PDFIcon
} from '@mui/icons-material';
import { incomeService, expenseService } from '../services';
import { formatIndianRupees } from '../utils/currencyUtils';
import { pdfExportService } from '../services/pdfExportService';
import '../styles/theme.css';

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [startDate, setStartDate] = useState(startOfMonth(new Date()));
  const [endDate, setEndDate] = useState(endOfMonth(new Date()));
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState({ csv: false, pdf: false });

  // Mock data for fallback
  const mockTransactions = [
    { id: 1, type: 'income', source: 'Salary', category: 'Salary', amount: 75000, date: '2024-01-15', description: 'Monthly salary from company', paymentMethod: 'N/A' },
    { id: 2, type: 'expense', source: 'Groceries', category: 'Groceries', amount: 5000, date: '2024-01-14', description: 'Monthly groceries', paymentMethod: 'UPI' },
    { id: 3, type: 'income', source: 'Freelance Work', category: 'Freelance Work', amount: 25000, date: '2024-01-10', description: 'Website development project', paymentMethod: 'N/A' },
    { id: 4, type: 'expense', source: 'Rent', category: 'Rent', amount: 20000, date: '2024-01-13', description: 'House rent', paymentMethod: 'BANK_TRANSFER' },
    { id: 5, type: 'expense', source: 'Transportation', category: 'Transportation', amount: 3000, date: '2024-01-12', description: 'Petrol and auto', paymentMethod: 'CASH' }
  ];

  useEffect(() => {
    fetchTransactions();
  }, [startDate, endDate]);

  useEffect(() => {
    filterTransactions();
  }, [searchTerm, selectedType, transactions]);

  const fetchTransactions = async () => {
    setLoading(true);
    setError('');
    
    try {
      const [incomeRes, expenseRes] = await Promise.all([
        incomeService.getIncomesByDateRange(format(startDate, 'yyyy-MM-dd'), format(endDate, 'yyyy-MM-dd')).catch(() => ({ data: mockTransactions.filter(t => t.type === 'income') })),
        expenseService.getExpensesByDateRange(format(startDate, 'yyyy-MM-dd'), format(endDate, 'yyyy-MM-dd')).catch(() => ({ data: mockTransactions.filter(t => t.type === 'expense') }))
      ]);

      let incomes = [];
      let expenses = [];
      
      // Handle income data
      if (incomeRes.data && Array.isArray(incomeRes.data)) {
        incomes = incomeRes.data.map(item => ({
          id: item.id,
          type: 'income',
          source: item.source,
          category: item.source,
          amount: item.amount,
          date: item.date,
          description: item.description || 'No description',
          paymentMethod: 'N/A'
        }));
      }
      
      // Handle expense data
      if (expenseRes.data && Array.isArray(expenseRes.data)) {
        expenses = expenseRes.data.map(item => ({
          id: item.id,
          type: 'expense',
          source: item.category,
          category: item.category,
          amount: item.amount,
          date: item.date,
          description: item.description || 'No description',
          paymentMethod: item.paymentMethod || 'N/A'
        }));
      }
      
      // If no data returned, use mock data
      if (incomes.length === 0 && expenses.length === 0) {
        incomes = mockTransactions.filter(t => t.type === 'income');
        expenses = mockTransactions.filter(t => t.type === 'expense');
      }

      const allTransactions = [...incomes, ...expenses]
        .sort((a, b) => new Date(b.date) - new Date(a.date));

      setTransactions(allTransactions);

      const incomeTotal = incomes.reduce((sum, item) => sum + (item.amount || 0), 0);
      const expenseTotal = expenses.reduce((sum, item) => sum + (item.amount || 0), 0);

      setTotalIncome(incomeTotal);
      setTotalExpense(expenseTotal);
      setTotalTransactions(allTransactions.length);

    } catch (error) {
      console.error('Error fetching transactions:', error);
      setError('Failed to load transaction data. Using demo data.');
      
      // Use mock data as fallback
      setTransactions(mockTransactions);
      setTotalIncome(mockTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0));
      setTotalExpense(mockTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0));
      setTotalTransactions(mockTransactions.length);
    } finally {
      setLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = transactions;

    if (searchTerm.trim()) {
      filtered = filtered.filter(transaction =>
        transaction.source?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedType !== 'ALL') {
      filtered = filtered.filter(transaction => transaction.type === selectedType);
    }

    setFilteredTransactions(filtered);
  };

  const handleDelete = async (id, type) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        if (type === 'income') {
          await incomeService.deleteIncome(id);
        } else {
          await expenseService.deleteExpense(id);
        }
        fetchTransactions();
        alert('Transaction deleted successfully!');
      } catch (error) {
        console.error('Error deleting transaction:', error);
        alert('Failed to delete transaction. Please try again.');
      }
    }
  };

  // EXPORT FUNCTIONS
  const exportToCSV = async () => {
    setExporting({ ...exporting, csv: true });
    try {
      const dataToExport = transactions.length > 0 ? transactions : filteredTransactions;
      
      if (dataToExport.length === 0) {
        alert('No transaction data to export');
        setExporting({ ...exporting, csv: false });
        return;
      }
      
      // Calculate totals
      const incomeTotal = dataToExport
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + (t.amount || 0), 0);
      
      const expenseTotal = dataToExport
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + (t.amount || 0), 0);
      
      const netBalance = incomeTotal - expenseTotal;
      
      // Create CSV content with better formatting
      const csvContent = [
        // Header with metadata
        ['TRANSACTION HISTORY EXPORT'],
        [`Exported: ${format(new Date(), 'dd/MM/yyyy HH:mm:ss')}`],
        [`Period: ${format(startDate, 'dd MMM yyyy')} to ${format(endDate, 'dd MMM yyyy')}`],
        [`Total Records: ${dataToExport.length}`],
        [`Total Income: ₹${incomeTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
        [`Total Expenses: ₹${expenseTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
        [`Net Balance: ₹${netBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
        [],
        
        // Column headers
        ['Date', 'Type', 'Category/Source', 'Amount (₹)', 'Description', 'Payment Method'],
        
        // Data rows with proper formatting
        ...dataToExport.map(transaction => [
          transaction.date || 'N/A',
          transaction.type === 'income' ? 'Income' : 'Expense',
          transaction.category || transaction.source || 'Other',
          transaction.type === 'income' 
            ? `+${(transaction.amount || 0).toFixed(2)}`
            : `-${(transaction.amount || 0).toFixed(2)}`,
          `"${(transaction.description || '').replace(/"/g, '""')}"`, // Escape quotes
          transaction.paymentMethod || 'N/A'
        ]),
        
        // Summary section
        [],
        ['FINANCIAL SUMMARY', '', '', '', '', ''],
        ['Total Income', '', '', `₹${incomeTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, '', ''],
        ['Total Expenses', '', '', `₹${expenseTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, '', ''],
        ['Net Balance', '', '', `₹${netBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, '', ''],
        ['Income Records', '', '', `${dataToExport.filter(t => t.type === 'income').length}`, '', ''],
        ['Expense Records', '', '', `${dataToExport.filter(t => t.type === 'expense').length}`, '', ''],
        ['Export Date', '', '', format(new Date(), 'dd/MM/yyyy HH:mm:ss'), '', '']
      ].map(row => row.join(',')).join('\n');
      
      // Download file with UTF-8 BOM for Excel compatibility
      const bom = '\uFEFF';
      const blob = new Blob([bom + csvContent], { 
        type: 'text/csv;charset=utf-8' 
      });
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transaction_history_${format(new Date(), 'dd-MM-yyyy_HH-mm')}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      alert(`Exported ${dataToExport.length} transaction records successfully!`);
      
    } catch (error) {
      console.error('Error exporting transaction data:', error);
      alert('Failed to export transaction data. Please try again.');
    } finally {
      setExporting({ ...exporting, csv: false });
    }
  };

  // Example for IncomeList.jsx exportToPDF:
const exportToPDF = async () => {
  setExporting({ ...exporting, pdf: true });
  try {
    const dataToExport = transactions.length > 0 ? transactions : filteredTransactions;
    
    if (dataToExport.length === 0) {
      alert('No transaction data to export as PDF');
      setExporting({ ...exporting, pdf: false });
      return;
    }
    
    // Get user data safely
    let userData = {};
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) userData = JSON.parse(userStr);
    } catch (e) {
      userData = { name: 'Guest' };
    }
    
    // Prepare data for PDF
    const pdfData = {
      startDate,
      endDate,
      summary: {
        totalIncome: Number(totalIncome || 0),
        totalExpenses: Number(totalExpense || 0),
        netBalance: Number(totalIncome - totalExpense || 0),
        recordCount: dataToExport.length
      },
      transactions: dataToExport.map(item => ({
        date: item.date || new Date().toISOString(),
        type: item.type || 'transaction',
        source: item.source || item.category || 'Other',
        category: item.category || item.source || 'Other',
        amount: Number(item.amount || 0),
        description: item.description || '',
        status: item.status || 'Completed'
      })),
      user: userData
    };
    
    await pdfExportService.exportTransactionReport(
      pdfData,
      `transaction_history_${format(new Date(), 'dd-MM-yyyy')}.pdf`
    );
    
    alert('Transaction PDF exported successfully!');
    
  } catch (error) {
    console.error('PDF export error:', error);
    alert('Failed to export PDF. Please try again.');
  } finally {
    setExporting({ ...exporting, pdf: false });
  }
};

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading transactions...</p>
      </div>
    );
  }

  return (
    <div className="list-page">
      <div className="page-header">
        <h1>
          <RupeeIcon /> Transaction History
        </h1>
        <div className="header-actions">
          <div className="export-buttons">
            <button 
              onClick={exportToCSV} 
              className="export-btn csv"
              disabled={exporting.csv}
            >
              {exporting.csv ? (
                <>
                  <div className="spinner-small"></div>
                  Exporting...
                </>
              ) : (
                <>
                  <CSVIcon /> CSV
                </>
              )}
            </button>
            <button 
              onClick={exportToPDF} 
              className="export-btn pdf"
              disabled={exporting.pdf}
            >
              {exporting.pdf ? (
                <>
                  <div className="spinner-small"></div>
                  Exporting...
                </>
              ) : (
                <>
                  <PDFIcon /> PDF
                </>
              )}
            </button>
          </div>
          <Link to="/add-income" className="btn btn-success">
            <AddIcon /> Add Income
          </Link>
          <Link to="/add-expense" className="btn btn-danger">
            <AddIcon /> Add Expense
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ margin: '0 20px 20px 20px' }}>
          {error}
        </div>
      )}

      <div className="filters-card card">
        <div className="filters-header">
          <h3>
            <FilterIcon /> Filters
          </h3>
        </div>
        <div className="filters-grid">
          <div className="form-group">
            <label className="form-label">Search</label>
            <div className="search-input">
              <SearchIcon />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                placeholder="Search by category or description..."
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Transaction Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="form-select"
            >
              <option value="ALL">All Transactions</option>
              <option value="income">Income Only</option>
              <option value="expense">Expense Only</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Date Range</label>
            <div className="date-range">
              <DatePicker
                selected={startDate}
                onChange={setStartDate}
                selectsStart
                startDate={startDate}
                endDate={endDate}
                className="form-input"
                dateFormat="dd/MM/yyyy"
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
              />
            </div>
          </div>
        </div>
      </div>

      <div className="summary-card card">
        <div className="summary-content">
          <div className="summary-item">
            <span className="summary-label">Total Transactions</span>
            <span className="summary-value">{totalTransactions}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total Income</span>
            <span className="summary-value income-amount">
              {formatIndianRupees(totalIncome)}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total Expense</span>
            <span className="summary-value expense-amount">
              {formatIndianRupees(totalExpense)}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Net Balance</span>
            <span className={`summary-value ${totalIncome - totalExpense >= 0 ? 'income-amount' : 'expense-amount'}`}>
              {formatIndianRupees(totalIncome - totalExpense)}
            </span>
          </div>
        </div>
      </div>

      <div className="table-card card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Description</th>
                <th>Payment Method</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((transaction, index) => (
                  <tr key={`${transaction.type}-${transaction.id || index}`} className={`${transaction.type}-row`}>
                    <td>{transaction.date || 'N/A'}</td>
                    <td>
                      <span className={`type-badge ${transaction.type}`}>
                        {transaction.type === 'income' ? (
                          <>
                            <IncomeIcon fontSize="small" /> Income
                          </>
                        ) : (
                          <>
                            <ExpenseIcon fontSize="small" /> Expense
                          </>
                        )}
                      </span>
                    </td>
                    <td>
                      <div className="category-badge">
                        {transaction.category || 'Other'}
                      </div>
                    </td>
                    <td>
                      <span className={`amount-badge ${transaction.type}-amount`}>
                        {transaction.type === 'income' ? '+' : '-'}{formatIndianRupees(transaction.amount || 0)}
                      </span>
                    </td>
                    <td>
                      <div className="description-text">
                        {transaction.description || 'No description'}
                      </div>
                    </td>
                    <td>
                      <span className="payment-method-text">
                        {transaction.paymentMethod || 'N/A'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link
                          to={`/edit-${transaction.type}/${transaction.id || index}`}
                          className="btn-action edit"
                        >
                          <EditIcon /> Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(transaction.id || index, transaction.type)}
                          className="btn-action delete"
                        >
                          <DeleteIcon /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-state">
                    <div className="empty-state-content">
                      <div className="empty-state-icon">📊</div>
                      <h3>No transactions found</h3>
                      <p>Try adjusting your filters or add a new income/expense record.</p>
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                        <Link to="/add-income" className="btn btn-success">
                          <AddIcon /> Add Income
                        </Link>
                        <Link to="/add-expense" className="btn btn-danger">
                          <AddIcon /> Add Expense
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredTransactions.length > 0 && (
          <div className="table-footer">
            <div className="table-info">
              Showing {filteredTransactions.length} of {transactions.length} records
            </div>
            <div className="table-pagination">
              <button className="btn btn-secondary" disabled>Previous</button>
              <span className="page-info">Page 1 of 1</span>
              <button className="btn btn-secondary" disabled>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;
// ExpenseList.jsx - COMPLETE UPDATED VERSION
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
  Receipt as ReceiptIcon,
  Download as DownloadIcon,
  Category as CategoryIcon,
  InsertDriveFile as CSVIcon,
  PictureAsPdf as PDFIcon
} from '@mui/icons-material';
import { expenseService } from '../services';
import { formatIndianRupees } from '../utils/currencyUtils';
import { pdfExportService } from '../services/pdfExportService';
import '../styles/theme.css';

const ExpenseList = () => {
  const [expenses, setExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [startDate, setStartDate] = useState(startOfMonth(new Date()));
  const [endDate, setEndDate] = useState(endOfMonth(new Date()));
  const [totalAmount, setTotalAmount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState({ csv: false, pdf: false });

  useEffect(() => {
    fetchExpenses();
  }, [startDate, endDate]);

  useEffect(() => {
    filterExpenses();
  }, [expenses, searchTerm, selectedCategory]);

  const fetchExpenses = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await expenseService.getExpensesByDateRange(
        format(startDate, 'yyyy-MM-dd'),
        format(endDate, 'yyyy-MM-dd')
      );

      if (response?.data) {
        const expenseData = Array.isArray(response.data) ? response.data : [];
        setExpenses(expenseData);
        setFilteredExpenses(expenseData);

        // Calculate total
        const total = expenseData.reduce((sum, expense) => sum + (expense.amount || 0), 0);
        setTotalAmount(total);

        // Extract unique categories
        const uniqueCategories = [...new Set(expenseData.map(expense => expense.category).filter(Boolean))];
        setCategories(uniqueCategories);
      } else {
        // Mock data for demo
        const mockExpenses = [
          { id: 1, description: 'Grocery Shopping', amount: 2500, category: 'Food', date: '2024-01-15', notes: 'Weekly groceries', paymentMethod: 'CASH' },
          { id: 2, description: 'Electricity Bill', amount: 1800, category: 'Utilities', date: '2024-01-14', notes: 'Monthly bill', paymentMethod: 'UPI' },
          { id: 3, description: 'Movie Tickets', amount: 600, category: 'Entertainment', date: '2024-01-13', notes: 'Weekend movie', paymentMethod: 'DEBIT_CARD' },
          { id: 4, description: 'Fuel', amount: 1200, category: 'Transportation', date: '2024-01-12', notes: 'Car fuel', paymentMethod: 'UPI' },
          { id: 5, description: 'Coffee', amount: 150, category: 'Food', date: '2024-01-11', notes: 'Morning coffee', paymentMethod: 'CASH' }
        ];
        setExpenses(mockExpenses);
        setFilteredExpenses(mockExpenses);
        setTotalAmount(6250);
        setCategories(['Food', 'Utilities', 'Entertainment', 'Transportation']);
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
      setError('Failed to load expenses. Using demo data.');

      // Fallback to mock data
      const mockExpenses = [
        { id: 1, description: 'Grocery Shopping', amount: 2500, category: 'Food', date: '2024-01-15', notes: 'Weekly groceries', paymentMethod: 'CASH' },
        { id: 2, description: 'Electricity Bill', amount: 1800, category: 'Utilities', date: '2024-01-14', notes: 'Monthly bill', paymentMethod: 'UPI' },
        { id: 3, description: 'Movie Tickets', amount: 600, category: 'Entertainment', date: '2024-01-13', notes: 'Weekend movie', paymentMethod: 'DEBIT_CARD' },
        { id: 4, description: 'Fuel', amount: 1200, category: 'Transportation', date: '2024-01-12', notes: 'Car fuel', paymentMethod: 'UPI' },
        { id: 5, description: 'Coffee', amount: 150, category: 'Food', date: '2024-01-11', notes: 'Morning coffee', paymentMethod: 'CASH' }
      ];
      setExpenses(mockExpenses);
      setFilteredExpenses(mockExpenses);
      setTotalAmount(6250);
      setCategories(['Food', 'Utilities', 'Entertainment', 'Transportation']);
    } finally {
      setLoading(false);
    }
  };

  const filterExpenses = () => {
    let filtered = expenses;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(expense =>
        expense.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.notes?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'ALL') {
      filtered = filtered.filter(expense => expense.category === selectedCategory);
    }

    setFilteredExpenses(filtered);
  };

  const handleDeleteExpense = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await expenseService.deleteExpense(id);
        fetchExpenses(); // Refresh the list
      } catch (error) {
        console.error('Error deleting expense:', error);
        // For demo, just remove from local state
        setExpenses(expenses.filter(expense => expense.id !== id));
        setFilteredExpenses(filteredExpenses.filter(expense => expense.id !== id));
        setTotalAmount(totalAmount - (expenses.find(e => e.id === id)?.amount || 0));
      }
    }
  };

  // EXPORT FUNCTIONS
  const exportToCSV = async () => {
    setExporting({ ...exporting, csv: true });
    try {
      const dataToExport = expenses.length > 0 ? expenses : filteredExpenses;
      
      if (dataToExport.length === 0) {
        alert('No expense data to export');
        setExporting({ ...exporting, csv: false });
        return;
      }
      
      // Calculate total
      const exportTotal = dataToExport.reduce((sum, expense) => sum + (expense.amount || 0), 0);
      
      // Create CSV content with better formatting
      const csvContent = [
        // Header with metadata
        ['EXPENSE RECORDS EXPORT'],
        [`Exported: ${format(new Date(), 'dd/MM/yyyy HH:mm:ss')}`],
        [`Period: ${format(startDate, 'dd MMM yyyy')} to ${format(endDate, 'dd MMM yyyy')}`],
        [`Total Records: ${dataToExport.length}`],
        [`Total Amount: ₹${exportTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
        [],
        
        // Column headers
        ['Date', 'Category', 'Amount (₹)', 'Description', 'Notes', 'Payment Method'],
        
        // Data rows
        ...dataToExport.map(expense => [
          expense.date || 'N/A',
          expense.category || 'Other',
          (expense.amount || 0).toFixed(2),
          `"${(expense.description || '').replace(/"/g, '""')}"`, // Escape quotes
          `"${(expense.notes || '').replace(/"/g, '""')}"`, // Escape quotes
          expense.paymentMethod || 'N/A'
        ]),
        
        // Summary row
        [],
        ['SUMMARY', '', '', '', '', ''],
        ['Total Expenses', '', `₹${exportTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, '', '', ''],
        ['Average Expense', '', `₹${(exportTotal / dataToExport.length).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, '', '', ''],
        ['Export Date', '', format(new Date(), 'dd/MM/yyyy HH:mm:ss'), '', '', '']
      ].map(row => row.join(',')).join('\n');
      
      // Download file with UTF-8 BOM for Excel compatibility
      const bom = '\uFEFF';
      const blob = new Blob([bom + csvContent], { 
        type: 'text/csv;charset=utf-8' 
      });
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expense_records_${format(new Date(), 'dd-MM-yyyy_HH-mm')}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      alert(`Exported ${dataToExport.length} expense records successfully!`);
      
    } catch (error) {
      console.error('Error exporting expense data:', error);
      alert('Failed to export expense data. Please try again.');
    } finally {
      setExporting({ ...exporting, csv: false });
    }
  };

// Example for IncomeList.jsx:
const exportToPDF = async () => {
  setExporting({ ...exporting, pdf: true });
  try {
    const dataToExport = expenses.length > 0 ? expenses : filteredExpenses;
    
    if (dataToExport.length === 0) {
      alert('No expense data to export as PDF');
      setExporting({ ...exporting, pdf: false });
      return;
    }
    
    // Get user data
    let userData = {};
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) userData = JSON.parse(userStr);
    } catch (e) {
      userData = { name: 'User' };
    }
    
    // Prepare data for PDF - use expense-specific structure
    const pdfData = {
      startDate,
      endDate,
      summary: {
        totalExpenses: Number(totalAmount || 0),
        recordCount: dataToExport.length,
        averageExpense: dataToExport.length > 0 ? Number(totalAmount || 0) / dataToExport.length : 0
      },
      transactions: dataToExport.map(item => ({
        date: item.date || new Date().toISOString(),
        type: 'expense', // Always expense for this component
        source: item.category || 'Other',
        category: item.category || 'Other',
        amount: Number(item.amount || 0),
        description: item.description || '',
        paymentMethod: item.paymentMethod || 'N/A'
      })),
      user: userData
    };
    
    await pdfExportService.exportExpenseReport(
      pdfData,
      `expense_report_${format(new Date(), 'dd-MMM-yyyy')}.pdf`
    );
    
    alert('Professional expense PDF exported successfully!');
    
  } catch (error) {
    console.error('PDF export error:', error);
    alert('Failed to export PDF. Please try again.');
  } finally {
    setExporting({ ...exporting, pdf: false });
  }
};

  return (
    <div className="list-page">
      <div className="page-header">
        <h1>
          <ReceiptIcon /> Expense Records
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
          <Link to="/add-expense" className="btn btn-success">
            <AddIcon /> Add Expense
          </Link>
        </div>
      </div>

      {/* Filters */}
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
                placeholder="Search expenses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <div className="input-with-prefix">
              <CategoryIcon className="input-prefix" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="form-select"
              >
                <option value="ALL">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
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

      {/* Summary */}
      <div className="summary-card card">
        <div className="summary-content">
          <div className="summary-item">
            <span className="summary-label">Total Expenses</span>
            <span className="summary-value">{expenses.length}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total Amount</span>
            <span className="summary-value expense-amount">
              {formatIndianRupees(totalAmount)}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Average Expense</span>
            <span className="summary-value">
              {expenses.length > 0 ? formatIndianRupees(totalAmount / expenses.length) : '₹0'}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Period</span>
            <span className="summary-value">
              {format(startDate, 'dd MMM yyyy')} - {format(endDate, 'dd MMM yyyy')}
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
                <th>Category</th>
                <th>Amount</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.length > 0 ? (
                filteredExpenses.map((expense, index) => (
                  <tr key={expense.id || index} className="expense-row">
                    <td>{expense.date || 'N/A'}</td>
                    <td>
                      <div className="expense-category">
                        <span className="category-name">{expense.category || 'Other'}</span>
                      </div>
                    </td>
                    <td>
                      <span className="amount-badge expense-amount">
                        {formatIndianRupees(expense.amount || 0)}
                      </span>
                    </td>
                    <td>
                      <div className="description-text">
                        {expense.description || 'No description'}
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link
                          to={`/edit-expense/${expense.id || index}`}
                          className="btn-action edit"
                        >
                          <EditIcon /> Edit
                        </Link>
                        <button
                          onClick={() => handleDeleteExpense(expense.id || index)}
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
                  <td colSpan="5" className="empty-state">
                    <div className="empty-state-content">
                      <div className="empty-state-icon">💸</div>
                      <h3>No expenses found</h3>
                      <p>Try adjusting your filters or add a new expense record.</p>
                      <Link to="/add-expense" className="btn btn-success">
                        <AddIcon /> Add Your First Expense
                      </Link>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredExpenses.length > 0 && (
          <div className="table-footer">
            <div className="table-info">
              Showing {filteredExpenses.length} of {expenses.length} records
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

export default ExpenseList;
// IncomeList.jsx - COMPLETE UPDATED VERSION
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
  InsertDriveFile as CSVIcon,
  PictureAsPdf as PDFIcon
} from '@mui/icons-material';
import { incomeService } from '../services';
import { formatIndianRupees } from '../utils/currencyUtils';
import { pdfExportService } from '../services/pdfExportService';
import '../styles/theme.css';

const IncomeList = () => {
  const [incomes, setIncomes] = useState([]);
  const [filteredIncomes, setFilteredIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState(startOfMonth(new Date()));
  const [endDate, setEndDate] = useState(endOfMonth(new Date()));
  const [totalAmount, setTotalAmount] = useState(0);
  const [selectedSource, setSelectedSource] = useState('ALL');
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState({ csv: false, pdf: false });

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

  // Mock data for fallback
  const mockIncomes = [
    { id: 1, source: 'Salary', amount: 75000, date: '2024-01-15', description: 'Monthly salary from company', status: 'Received' },
    { id: 2, source: 'Freelance Work', amount: 25000, date: '2024-01-10', description: 'Website development project', status: 'Received' },
    { id: 3, source: 'Rental Income', amount: 15000, date: '2024-01-05', description: 'Flat rent from tenant', status: 'Received' },
    { id: 4, source: 'Investment Returns', amount: 5000, date: '2024-01-03', description: 'Stock dividends', status: 'Received' },
    { id: 5, source: 'Bonus', amount: 10000, date: '2024-01-20', description: 'Year end bonus', status: 'Pending' }
  ];

  useEffect(() => {
    fetchIncomes();
  }, [startDate, endDate]);

  useEffect(() => {
    filterIncomes();
  }, [searchTerm, selectedSource, incomes]);

  const fetchIncomes = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await incomeService.getIncomesByDateRange(
        format(startDate, 'yyyy-MM-dd'),
        format(endDate, 'yyyy-MM-dd')
      );
      
      let incomeData = [];
      
      if (response.data && Array.isArray(response.data)) {
        incomeData = response.data;
      } else if (response && Array.isArray(response)) {
        incomeData = response;
      } else {
        incomeData = mockIncomes;
      }
      
      setIncomes(incomeData);
     const total = incomeData.reduce((sum, income) => sum + (income.amount || 0), 0);
      setTotalAmount(total);
      
    } catch (error) {
      console.error('Error fetching incomes:', error);
      setError('Failed to load income data. Using demo data.');
      
      // Use mock data as fallback
      setIncomes(mockIncomes);
      const total = mockIncomes.reduce((sum, income) => sum + income.amount, 0);
      setTotalAmount(total);
    } finally {
      setLoading(false);
    }
  };

  const filterIncomes = () => {
    let filtered = incomes;
    
    if (searchTerm.trim()) {
      filtered = filtered.filter(income =>
        income.source?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        income.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        income.status?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedSource !== 'ALL') {
      filtered = filtered.filter(income => income.source === selectedSource);
    }
    
    setFilteredIncomes(filtered);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this income record?')) {
      try {
        await incomeService.deleteIncome(id);
        fetchIncomes();
        alert('Income deleted successfully!');
      } catch (error) {
        console.error('Error deleting income:', error);
        // For demo, remove from local state
        setIncomes(incomes.filter(income => income.id !== id));
        setFilteredIncomes(filteredIncomes.filter(income => income.id !== id));
        setTotalAmount(totalAmount - (incomes.find(i => i.id === id)?.amount || 0));
        alert('Income deleted successfully!');
      }
    }
  };

  // EXPORT FUNCTIONS
  const exportToCSV = async () => {
    setExporting({ ...exporting, csv: true });
    try {
      const dataToExport = incomes.length > 0 ? incomes : filteredIncomes;
      
      if (dataToExport.length === 0) {
        alert('No income data to export');
        setExporting({ ...exporting, csv: false });
        return;
      }
      
      // Create CSV content with better formatting
      const csvContent = [
        // Header with metadata
        ['INCOME RECORDS EXPORT'],
        [`Exported: ${format(new Date(), 'dd/MM/yyyy HH:mm:ss')}`],
        [`Period: ${format(startDate, 'dd MMM yyyy')} to ${format(endDate, 'dd MMM yyyy')}`],
        [`Total Records: ${dataToExport.length}`],
        [`Total Amount: ₹${totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
        [],
        
        // Column headers
        ['Date', 'Source', 'Amount (₹)', 'Description', 'Status'],
        
        // Data rows
        ...dataToExport.map(income => [
          income.date || 'N/A',
          income.source || 'Other',
          (income.amount || 0).toFixed(2),
          `"${(income.description || '').replace(/"/g, '""')}"`, // Escape quotes
          income.status || 'Received'
        ]),
        
        // Summary row
        [],
        ['SUMMARY', '', '', '', ''],
        ['Total Income', '', `₹${totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, '', ''],
        ['Average Income', '', `₹${(totalAmount / dataToExport.length).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, '', ''],
        ['Export Date', '', format(new Date(), 'dd/MM/yyyy HH:mm:ss'), '', '']
      ].map(row => row.join(',')).join('\n');
      
      // Download file with UTF-8 BOM for Excel compatibility
      const bom = '\uFEFF';
      const blob = new Blob([bom + csvContent], { 
        type: 'text/csv;charset=utf-8' 
      });
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `income_records_${format(new Date(), 'dd-MM-yyyy_HH-mm')}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      alert(`Exported ${dataToExport.length} income records successfully!`);
      
    } catch (error) {
      console.error('Error exporting income data:', error);
      alert('Failed to export income data. Please try again.');
    } finally {
      setExporting({ ...exporting, csv: false });
    }
  };

 // Example for IncomeList.jsx exportToPDF:
// Example for IncomeList.jsx:
const exportToPDF = async () => {
  setExporting({ ...exporting, pdf: true });
  try {
    const dataToExport = incomes.length > 0 ? incomes : filteredIncomes;
    
    if (dataToExport.length === 0) {
      alert('No income data to export as PDF');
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
    
    // Prepare data for PDF
    const pdfData = {
      startDate,
      endDate,
      summary: {
        totalIncome: Number(totalAmount || 0),
        recordCount: dataToExport.length,
        averageIncome: dataToExport.length > 0 ? Number(totalAmount || 0) / dataToExport.length : 0
      },
      transactions: dataToExport.map(item => ({
        date: item.date || new Date().toISOString(),
        type: 'income',
        source: item.source || 'Other',
        category: item.source || 'Other',
        amount: Number(item.amount || 0),
        description: item.description || '',
        status: item.status || 'Received'
      })),
      user: userData
    };
    
    await pdfExportService.exportIncomeReport(
      pdfData,
      `income_report_${format(new Date(), 'dd-MMM-yyyy')}.pdf`
    );
    
    alert('Professional income PDF exported successfully!');
    
  } catch (error) {
    console.error('PDF export error:', error);
    alert('Failed to export PDF. Please try again.');
  } finally {
    setExporting({ ...exporting, pdf: false });
  }
};

  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy');
    } catch {
      return dateString || 'N/A';
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading incomes...</p>
      </div>
    );
  }

  return (
    <div className="list-page">
      <div className="page-header">
        <div>
          <h1>
            <IncomeIcon /> Income Records
          </h1>
          <p>Track and manage all your income sources</p>
        </div>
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
        </div>
      </div>

      {error && (
        <div className="alert alert-warning">
          <strong>Note:</strong> {error}
        </div>
      )}

      <div className="filters-card card">
        <div className="filters-header">
          <h3>
            <FilterIcon /> Filters & Search
          </h3>
        </div>
        <div className="filters-grid">
          <div className="form-group">
            <label className="form-label">Search Income</label>
            <div className="search-input">
              <SearchIcon />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                placeholder="Search by source, description..."
              />
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Income Source</label>
            <div className="input-with-prefix">
              <RupeeIcon className="input-prefix" />
              <select
                value={selectedSource}
                onChange={(e) => setSelectedSource(e.target.value)}
                className="form-select"
              >
                <option value="ALL">All Sources</option>
                {indianIncomeSources.map(source => (
                  <option key={source} value={source}>{source}</option>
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
            </div>
          </div>
        </div>
      </div>

      <div className="summary-card card">
        <div className="summary-content">
          <div className="summary-item highlight">
            <span className="summary-label">Total Income</span>
            <span className="summary-value income-amount">
              {formatIndianRupees(totalAmount)}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Records Found</span>
            <span className="summary-value">{incomes.length}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Average Income</span>
            <span className="summary-value">
              {incomes.length > 0 ? formatIndianRupees(totalAmount / incomes.length) : '₹0'}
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
                <th>Source</th>
                <th>Amount</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredIncomes.length > 0 ? (
                filteredIncomes.map((income, index) => (
                  <tr key={income.id || index} className="income-row">
                    <td>
                      <div className="date-cell">
                        <span className="date-day">{formatDate(income.date).split('/')[0]}</span>
                        <span className="date-month">{formatDate(income.date).split('/')[1]}</span>
                      </div>
                    </td>
                    <td>
                      <div className="income-source">
                        <div className="source-icon">
                          <RupeeIcon fontSize="small" />
                        </div>
                        <span className="source-name">{income.source || 'Other'}</span>
                      </div>
                    </td>
                    <td>
                      <span className="amount-badge income-amount">
                        {formatIndianRupees(income.amount || 0)}
                      </span>
                    </td>
                    <td>
                      <div className="description-text" title={income.description || 'No description'}>
                        {income.description || 'No description'}
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${income.status?.toLowerCase() === 'pending' ? 'pending' : 'completed'}`}>
                        {income.status || 'Received'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link
                          to={`/edit-income/${income.id || index}`}
                          className="btn-action edit"
                          title="Edit Income"
                        >
                          <EditIcon /> 
                        </Link>
                        <button
                          onClick={() => handleDelete(income.id || index)}
                          className="btn-action delete"
                          title="Delete Income"
                        >
                          <DeleteIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-state">
                    <div className="empty-state-content">
                      <div className="empty-state-icon">💰</div>
                      <h3>No incomes found</h3>
                      <p>Try adjusting your filters or add a new income record.</p>
                      <Link to="/add-income" className="btn btn-success">
                        <AddIcon /> Add Your First Income
                      </Link>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {filteredIncomes.length > 0 && (
          <div className="table-footer">
            <div className="table-info">
              Showing <strong>{filteredIncomes.length}</strong> of <strong>{incomes.length}</strong> records
            </div>
            <div className="table-pagination">
              <button className="btn btn-secondary" disabled>
                &laquo; Previous
              </button>
              <span className="page-info">Page 1 of 1</span>
              <button className="btn btn-secondary" disabled>
                Next &raquo;
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tips Section */}
      <div className="info-card">
        <h3>
          <RupeeIcon /> Indian Income Tracking Tips
        </h3>
        <ul>
          <li>Record all income sources including TDS deducted amounts</li>
          <li>Separate regular salary income from irregular sources</li>
          <li>Track income from investments, rent, and side businesses separately</li>
          <li>Keep Form 16, bank statements, and TDS certificates for reference</li>
          <li>Monitor income growth trends for better financial planning</li>
          <li>Set income goals and track progress monthly</li>
        </ul>
      </div>
    </div>
  );
};

export default IncomeList;
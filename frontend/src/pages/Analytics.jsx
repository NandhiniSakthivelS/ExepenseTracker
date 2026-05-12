// Analytics.jsx - COMPLETE UPDATED VERSION
import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, startOfYear, endOfYear } from 'date-fns';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Download as DownloadIcon,
  FilterList as FilterIcon,
  CurrencyRupee as RupeeIcon,
  Insights as InsightsIcon,
  InsertDriveFile as CSVIcon,
  PictureAsPdf as PDFIcon
} from '@mui/icons-material';
import { analyticsService } from '../services';
import { formatIndianRupees, formatCompact } from '../utils/currencyUtils';
import ChartWrapper from '../components/ChartWrapper';
import { pdfExportService } from '../services/pdfExportService';
import '../styles/theme.css';

const Analytics = () => {
  const [startDate, setStartDate] = useState(startOfYear(new Date()));
  const [endDate, setEndDate] = useState(endOfYear(new Date()));
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [hasData, setHasData] = useState(false);
  const [exporting, setExporting] = useState({ csv: false, pdf: false });

  const COLORS = ['#00b8a9', '#08d9d6', '#ff2e63', '#2d4059', '#FF9933', '#888888', '#006BB7'];

  // Pre-defined mock data
  const mockMonthlyData = [
    { month: 'Jan', totalIncome: 75000, totalExpense: 45000, balance: 30000 },
    { month: 'Feb', totalIncome: 80000, totalExpense: 50000, balance: 30000 },
    { month: 'Mar', totalIncome: 85000, totalExpense: 55000, balance: 30000 },
    { month: 'Apr', totalIncome: 90000, totalExpense: 60000, balance: 30000 },
    { month: 'May', totalIncome: 95000, totalExpense: 65000, balance: 30000 },
    { month: 'Jun', totalIncome: 100000, totalExpense: 70000, balance: 30000 }
  ];

  const mockCategoryData = [
    { category: 'Food & Dining', totalAmount: 15000, percentage: 30 },
    { category: 'Rent & EMI', totalAmount: 25000, percentage: 50 },
    { category: 'Transportation', totalAmount: 5000, percentage: 10 },
    { category: 'Entertainment', totalAmount: 3000, percentage: 6 },
    { category: 'Shopping', totalAmount: 2000, percentage: 4 }
  ];

  // Initialize with mock data
  useEffect(() => {
    setMonthlyData(mockMonthlyData);
    setCategoryData(mockCategoryData);
    setHasData(true);
    fetchAnalyticsData(); // Then try to fetch real data
  }, []);

  useEffect(() => {
    fetchAnalyticsData();
  }, [startDate, endDate]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    
    try {
      const [categoryRes, monthlyRes] = await Promise.all([
        analyticsService.getCategorySummary(
          format(startDate, 'yyyy-MM-dd'),
          format(endDate, 'yyyy-MM-dd')
        ).catch(() => ({ data: mockCategoryData })),
        analyticsService.getMonthlySummary(6).catch(() => ({ data: mockMonthlyData }))
      ]);

      // Update with real data if available
      if (categoryRes?.data && Array.isArray(categoryRes.data) && categoryRes.data.length > 0) {
        setCategoryData(categoryRes.data);
      }
      
      if (monthlyRes?.data && Array.isArray(monthlyRes.data) && monthlyRes.data.length > 0) {
        setMonthlyData(monthlyRes.data);
      }
      
      setHasData(true);

    } catch (error) {
      console.log('Using demo analytics data:', error.message);
      // Keep mock data
    } finally {
      setLoading(false);
    }
  };

  const getInsights = () => {
    const dataToUse = monthlyData && Array.isArray(monthlyData) ? monthlyData : mockMonthlyData;

    if (dataToUse.length < 2) {
      return [
        {
          type: 'income',
          change: 5.2,
          text: 'Income increased by 5.2% compared to last month'
        },
        {
          type: 'expense',
          change: -2.1,
          text: 'Expenses decreased by 2.1% compared to last month'
        },
        {
          type: 'savings',
          change: 10.5,
          text: 'Savings increased by ₹3,000'
        }
      ];
    }

    const latestMonth = dataToUse[0] || {};
    const previousMonth = dataToUse[1] || {};

    const prevIncome = previousMonth.totalIncome || previousMonth.income || 1;
    const prevExpense = previousMonth.totalExpense || previousMonth.expense || 1;
    
    const incomeChange = ((latestMonth.totalIncome || latestMonth.income || 0) - prevIncome) / prevIncome * 100;
    const expenseChange = ((latestMonth.totalExpense || latestMonth.expense || 0) - prevExpense) / prevExpense * 100;

    return [
      {
        type: 'income',
        change: incomeChange,
        text: incomeChange >= 0
          ? `Income increased by ${incomeChange.toFixed(1)}% compared to last month`
          : `Income decreased by ${Math.abs(incomeChange).toFixed(1)}% compared to last month`
      },
      {
        type: 'expense',
        change: expenseChange,
        text: expenseChange >= 0
          ? `Expenses increased by ${expenseChange.toFixed(1)}% compared to last month`
          : `Expenses decreased by ${Math.abs(expenseChange).toFixed(1)}% compared to last month`
      },
      {
        type: 'savings',
        change: ((latestMonth.balance || 0) - (previousMonth.balance || 0)) / (previousMonth.balance || 1) * 100,
        text: (latestMonth.balance || 0) >= (previousMonth.balance || 0)
          ? `Savings increased by ${formatIndianRupees((latestMonth.balance || 0) - (previousMonth.balance || 0))}`
          : `Savings decreased by ${formatIndianRupees(Math.abs((latestMonth.balance || 0) - (previousMonth.balance || 0)))}`
      }
    ];
  };

  // EXPORT FUNCTIONS
  const exportToCSV = () => {
    setExporting({ ...exporting, csv: true });
    try {
      const dataToUse = monthlyData && Array.isArray(monthlyData) ? monthlyData : mockMonthlyData;
      const categoryDataToUse = categoryData && Array.isArray(categoryData) ? categoryData : mockCategoryData;
      
      if (dataToUse.length === 0) {
        alert('No analytics data to export');
        setExporting({ ...exporting, csv: false });
        return;
      }
      
      // Calculate totals
      const totalIncome = dataToUse.reduce((sum, item) => sum + (item.totalIncome || item.income || 0), 0);
      const totalExpense = dataToUse.reduce((sum, item) => sum + (item.totalExpense || item.expense || 0), 0);
      const totalBalance = totalIncome - totalExpense;
      
      // Create comprehensive CSV with multiple sections
      const csvLines = [];
      
      // 1. ANALYTICS HEADER
      csvLines.push('FINANCIAL ANALYTICS EXPORT');
      csvLines.push(`Exported: ${format(new Date(), 'dd/MM/yyyy HH:mm:ss')}`);
      csvLines.push(`Period: ${format(startDate, 'dd MMM yyyy')} to ${format(endDate, 'dd MMM yyyy')}`);
      csvLines.push('');
      
      // 2. MONTHLY SUMMARY SECTION
      csvLines.push('MONTHLY FINANCIAL SUMMARY');
      csvLines.push('Month,Income (₹),Expenses (₹),Balance (₹),Savings Rate (%)');
      
      dataToUse.forEach(item => {
        const income = item.totalIncome || item.income || 0;
        const expense = item.totalExpense || item.expense || 0;
        const balance = item.balance || (income - expense);
        const savingsRate = income > 0 ? ((balance / income) * 100).toFixed(1) : '0.0';
        
        csvLines.push([
          item.month || 'N/A',
          income.toFixed(2),
          expense.toFixed(2),
          balance.toFixed(2),
          savingsRate
        ].join(','));
      });
      
      csvLines.push('');
      
      // 3. CATEGORY BREAKDOWN SECTION
      csvLines.push('EXPENSE CATEGORY BREAKDOWN');
      csvLines.push('Category,Amount (₹),Percentage (%)');
      
      categoryDataToUse.forEach(item => {
        csvLines.push([
          item.category || item.name || 'Other',
          (item.totalAmount || item.value || 0).toFixed(2),
          (item.percentage || 0).toFixed(1)
        ].join(','));
      });
      
      csvLines.push('');
      
      // 4. FINANCIAL INSIGHTS SECTION
      csvLines.push('FINANCIAL INSIGHTS');
      const insights = getInsights();
      insights.forEach((insight, index) => {
        csvLines.push([
          `Insight ${index + 1}:`,
          insight.text,
          `Change: ${insight.change >= 0 ? '+' : ''}${insight.change.toFixed(1)}%`
        ].join(','));
      });
      
      csvLines.push('');
      
      // 5. OVERALL SUMMARY
      csvLines.push('OVERALL FINANCIAL SUMMARY');
      csvLines.push('Metric,Value');
      csvLines.push(`Total Income,₹${totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
      csvLines.push(`Total Expenses,₹${totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
      csvLines.push(`Net Balance,₹${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
      csvLines.push(`Average Monthly Income,₹${(totalIncome / dataToUse.length).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
      csvLines.push(`Average Monthly Expense,₹${(totalExpense / dataToUse.length).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
      csvLines.push(`Savings Rate,${totalIncome > 0 ? ((totalBalance / totalIncome) * 100).toFixed(1) : 0}%`);
      
      // Convert to CSV string
      const csvContent = csvLines.join('\n');
      
      // Download file with UTF-8 BOM for Excel compatibility
      const bom = '\uFEFF';
      const blob = new Blob([bom + csvContent], { 
        type: 'text/csv;charset=utf-8' 
      });
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `financial_analytics_${format(new Date(), 'dd-MM-yyyy_HH-mm')}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      alert('Analytics data exported successfully!');
      
    } catch (error) {
      console.error('Error exporting analytics:', error);
      alert('Failed to export analytics data. Please try again.');
    } finally {
      setExporting({ ...exporting, csv: false });
    }
  };

  // In Analytics.jsx - Update the exportToPDF function:
// In Analytics.jsx - Update exportToPDF:
const exportToPDF = async () => {
  setExporting({ ...exporting, pdf: true });
  try {
    const dataToUse = monthlyData && Array.isArray(monthlyData) ? monthlyData : mockMonthlyData;
    const categoryDataToUse = categoryData && Array.isArray(categoryData) ? categoryData : mockCategoryData;
    
    if (dataToUse.length === 0) {
      alert('No analytics data to export as PDF');
      setExporting({ ...exporting, pdf: false });
      return;
    }
    
    // Calculate totals
    const totalIncome = dataToUse.reduce((sum, item) => {
      return sum + Number(item.totalIncome || item.income || 0);
    }, 0);
    
    const totalExpense = dataToUse.reduce((sum, item) => {
      return sum + Number(item.totalExpense || item.expense || 0);
    }, 0);
    
    const totalBalance = totalIncome - totalExpense;
    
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
        totalIncome,
        totalExpenses: totalExpense,
        netBalance: totalBalance,
        savingsRate: totalIncome > 0 ? ((totalBalance / totalIncome) * 100).toFixed(1) : '0.0',
        recordCount: dataToUse.length
      },
      monthlyData: dataToUse.map(item => ({
        month: item.month || 'N/A',
        totalIncome: Number(item.totalIncome || item.income || 0),
        totalExpense: Number(item.totalExpense || item.expense || 0),
        balance: Number(item.balance || (Number(item.totalIncome || item.income || 0) - Number(item.totalExpense || item.expense || 0)))
      })),
      categoryData: categoryDataToUse.map(item => ({
        category: item.category || item.name || 'Other',
        totalAmount: Number(item.totalAmount || item.value || 0),
        percentage: Number(item.percentage || 0)
      })),
      user: userData
    };
    
    await pdfExportService.exportAnalyticsReport(
      pdfData,
      `financial_analytics_${format(new Date(), 'dd-MMM-yyyy')}.pdf`
    );
    
    alert('Professional PDF exported successfully!');
    
  } catch (error) {
    console.error('PDF export error:', error);
    alert('Failed to export PDF. Please try again.');
  } finally {
    setExporting({ ...exporting, pdf: false });
  }
};

  // Safe data for charts
  const safeMonthlyData = monthlyData && Array.isArray(monthlyData) ? monthlyData : mockMonthlyData;
  const safeCategoryData = categoryData && Array.isArray(categoryData) ? categoryData : mockCategoryData;

  return (
    <div className="analytics-page">
      <div className="page-header">
        <div>
          <h1>
            <InsightsIcon /> Financial Analytics
          </h1>
          <p>Detailed insights and visualizations of your Indian finances</p>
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
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab ${activeTab === 'expenses' ? 'active' : ''}`}
          onClick={() => setActiveTab('expenses')}
        >
          Expenses
        </button>
        <button 
          className={`tab ${activeTab === 'income' ? 'active' : ''}`}
          onClick={() => setActiveTab('income')}
        >
          Income
        </button>
        <button 
          className={`tab ${activeTab === 'trends' ? 'active' : ''}`}
          onClick={() => setActiveTab('trends')}
        >
          Trends
        </button>
      </div>

      {/* Insights */}
      <div className="insights-container">
        <h2>Key Insights</h2>
        <div className="insights-grid">
          {getInsights().map((insight, index) => (
            <div key={index} className={`insight-card ${insight.type}`}>
              {insight.change >= 0 ? (
                <TrendingUpIcon className="insight-icon positive" />
              ) : (
                <TrendingDownIcon className="insight-icon negative" />
              )}
              <p>{insight.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        <div className="chart-container large">
          <h3>
            <RupeeIcon /> Monthly Income vs Expense
          </h3>
          {safeMonthlyData.length > 0 && (
            <ChartWrapper>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart 
                  data={safeMonthlyData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    tickFormatter={(value) => formatCompact(value || 0)}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value) => [formatIndianRupees(value || 0), 'Amount']}
                    labelStyle={{ fontSize: 12 }}
                  />
                  <Legend />
                  <Bar
                    dataKey="totalIncome"
                    name="Income"
                    fill="#08d9d6"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                  <Bar 
                    dataKey="totalExpense" 
                    name="Expense" 
                    fill="#ff2e63" 
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartWrapper>
          )}
        </div>

        <div className="chart-container">
          <h3>
            <RupeeIcon /> Expense Distribution
          </h3>
          {safeCategoryData.length > 0 && (
            <ChartWrapper>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={safeCategoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${(entry.percentage || 0).toFixed(1)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="totalAmount"
                    nameKey="category"
                  >
                    {safeCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [formatIndianRupees(value || 0), 'Amount']}
                    labelFormatter={(label) => `Category: ${label}`}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartWrapper>
          )}
        </div>

        <div className="chart-container">
          <h3>
            <RupeeIcon /> Balance Trend
          </h3>
          {safeMonthlyData.length > 0 && (
            <ChartWrapper>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart 
                  data={safeMonthlyData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    tickFormatter={(value) => formatCompact(value || 0)}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value) => [formatIndianRupees(value || 0), 'Amount']}
                    labelStyle={{ fontSize: 12 }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="balance"
                    name="Balance"
                    stroke="#00b8a9"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartWrapper>
          )}
        </div>

        <div className="chart-container">
          <h3>
            <RupeeIcon /> Spending Radar
          </h3>
          {safeCategoryData.length > 0 && (
            <ChartWrapper>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart 
                  cx="50%" 
                  cy="50%" 
                  outerRadius="80%" 
                  data={safeCategoryData.slice(0, 6)}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <PolarGrid />
                  <PolarAngleAxis 
                    dataKey="category" 
                    tick={{ fontSize: 12 }}
                  />
                  <PolarRadiusAxis 
                    tick={{ fontSize: 10 }}
                  />
                  <Radar
                    name="Expenses"
                    dataKey="totalAmount"
                    stroke="#ff2e63"
                    fill="#ff2e63"
                    fillOpacity={0.6}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </ChartWrapper>
          )}
        </div>
      </div>

      {/* Recommendations for Indian Context */}
      <div className="recommendations card">
        <h2>Indian Financial Recommendations</h2>
        <div className="recommendations-grid">
          <div className="recommendation">
            <div className="rec-icon">🏠</div>
            <h4>Reduce EMI Burden</h4>
            <p>Consider refinancing or prepayment to reduce interest burden on loans.</p>
          </div>
          <div className="recommendation">
            <div className="rec-icon">💰</div>
            <h4>Increase Tax Savings</h4>
            <p>Invest in ELSS, PPF, or NPS to save up to ₹1.5 lakhs under Section 80C.</p>
          </div>
          <div className="recommendation">
            <div className="rec-icon">📱</div>
            <h4>Track UPI Expenses</h4>
            <p>Monitor UPI transactions closely as they can accumulate quickly.</p>
          </div>
          <div className="recommendation">
            <div className="rec-icon">💳</div>
            <h4>Use Credit Card Benefits</h4>
            <p>Leverage credit card rewards and cashback for regular expenses.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
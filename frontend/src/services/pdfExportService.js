// pdfExportService.js - PROFESSIONAL VERSION
import jsPDF from 'jspdf';
import { format, isValid, parseISO } from 'date-fns';

class PDFExportService {
  
  // Main export method with perfect alignment and styling
  exportFinancialReport(data, filename = 'financial_report.pdf', reportType = 'General') {
    try {
      const pdf = new jsPDF('portrait', 'mm', 'a4');
      const pageWidth = 210;
      const margin = 20;
      let yPosition = 25;
      
      // 1. PROFESSIONAL HEADER
      yPosition = this.addProfessionalHeader(pdf, reportType, data.startDate, data.endDate);
      
      // 2. EXECUTIVE SUMMARY
      if (data.summary) {
        yPosition = this.addExecutiveSummary(pdf, data.summary, yPosition);
        yPosition += 15;
      }
      
      // 3. DETAILED TRANSACTIONS
      if (data.transactions && Array.isArray(data.transactions) && data.transactions.length > 0) {
        yPosition = this.addTransactionsTable(pdf, data.transactions, yPosition);
      }
      
      // 4. MONTHLY ANALYTICS (for analytics report)
      if (data.monthlyData && Array.isArray(data.monthlyData) && data.monthlyData.length > 0) {
        if (yPosition > 240) {
          pdf.addPage();
          yPosition = 25;
          this.addReportHeader(pdf, 'Monthly Analytics', data.startDate, data.endDate);
        }
        yPosition = this.addMonthlyAnalytics(pdf, data.monthlyData, yPosition);
      }
      
      // 5. CATEGORY BREAKDOWN (for analytics report)
      if (data.categoryData && Array.isArray(data.categoryData) && data.categoryData.length > 0) {
        if (yPosition > 240) {
          pdf.addPage();
          yPosition = 25;
          this.addReportHeader(pdf, 'Category Breakdown', data.startDate, data.endDate);
        }
        this.addCategoryBreakdown(pdf, data.categoryData, yPosition);
      }
      
      // 6. PROFESSIONAL FOOTER
      this.addProfessionalFooter(pdf, data.user);
      
      // Save PDF
      pdf.save(filename);
      return true;
      
    } catch (error) {
      console.error('PDF Export Error:', error);
      throw error;
    }
  }
  
  // ========== HEADER SECTION ==========
  addProfessionalHeader(pdf, title, startDate, endDate) {
    const pageWidth = 210;
    const margin = 20;
    
    // Company Logo Area
    pdf.setFillColor(45, 64, 89); // Dark blue
    pdf.rect(0, 0, pageWidth, 20, 'F');
    
    // App Name
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.setTextColor(255, 255, 255);
    pdf.text('🇮🇳 EXPENSE TRACKER', pageWidth / 2, 12, { align: 'center' });
    
    // Report Title
    pdf.setTextColor(45, 64, 89);
    pdf.setFontSize(20);
    pdf.text(title || 'Financial Report', pageWidth / 2, 40, { align: 'center' });
    
    // Report Details
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(100, 100, 100);
    
    const startDateStr = startDate ? format(startDate, 'dd MMM yyyy') : format(new Date(), 'dd MMM yyyy');
    const endDateStr = endDate ? format(endDate, 'dd MMM yyyy') : format(new Date(), 'dd MMM yyyy');
    
    pdf.text(`Report Period: ${startDateStr} to ${endDateStr}`, margin, 55);
    pdf.text(`Generated: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, pageWidth - margin, 55, { align: 'right' });
    
    // Separator Line
    pdf.setDrawColor(0, 184, 169); // Teal
    pdf.setLineWidth(1);
    pdf.line(margin, 60, pageWidth - margin, 60);
    
    return 65; // Return next Y position
  }
  
  addReportHeader(pdf, title, startDate, endDate) {
    const pageWidth = 210;
    const margin = 20;
    
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.setTextColor(45, 64, 89);
    pdf.text(title, pageWidth / 2, 30, { align: 'center' });
    
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Continued from previous page`, pageWidth / 2, 40, { align: 'center' });
    
    return 50;
  }
  
  // ========== EXECUTIVE SUMMARY ==========
  addExecutiveSummary(pdf, summary, yPosition) {
    const pageWidth = 210;
    const margin = 20;
    
    // Section Title
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.setTextColor(45, 64, 89);
    pdf.text('Executive Summary', margin, yPosition);
    yPosition += 10;
    
    // Summary Cards
    const cardWidth = 55;
    const cardHeight = 35;
    const gap = (pageWidth - (margin * 2) - (cardWidth * 3)) / 2;
    
    const totalIncome = Number(summary.totalIncome || 0);
    const totalExpenses = Number(summary.totalExpenses || 0);
    const netBalance = totalIncome - totalExpenses;
    
    // Income Card
    this.createSummaryCard(pdf, margin, yPosition, cardWidth, cardHeight,
      'TOTAL INCOME',
      this.formatCurrency(totalIncome),
      [76, 175, 80] // Green
    );
    
    // Expense Card
    this.createSummaryCard(pdf, margin + cardWidth + gap, yPosition, cardWidth, cardHeight,
      'TOTAL EXPENSES',
      this.formatCurrency(totalExpenses),
      [244, 67, 54] // Red
    );
    
    // Balance Card
    this.createSummaryCard(pdf, margin + (cardWidth + gap) * 2, yPosition, cardWidth, cardHeight,
      'NET BALANCE',
      this.formatCurrency(netBalance),
      netBalance >= 0 ? [76, 175, 80] : [244, 67, 54]
    );
    
    // Additional Metrics
    yPosition += cardHeight + 15;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(100, 100, 100);
    
    const metrics = [];
    if (summary.recordCount !== undefined) {
      metrics.push(`Total Records: ${summary.recordCount}`);
    }
    if (summary.averageIncome !== undefined) {
      metrics.push(`Average Income: ${this.formatCurrency(summary.averageIncome)}`);
    }
    if (summary.averageExpense !== undefined) {
      metrics.push(`Average Expense: ${this.formatCurrency(summary.averageExpense)}`);
    }
    if (summary.savingsRate !== undefined) {
      metrics.push(`Savings Rate: ${summary.savingsRate}%`);
    }
    
    // Display metrics in two columns
    const midPoint = Math.ceil(metrics.length / 2);
    let xPos = margin;
    
    metrics.slice(0, midPoint).forEach((metric, index) => {
      pdf.text(metric, xPos, yPosition + (index * 7));
    });
    
    xPos = pageWidth / 2 + 20;
    metrics.slice(midPoint).forEach((metric, index) => {
      pdf.text(metric, xPos, yPosition + (index * 7));
    });
    
    return yPosition + (Math.max(midPoint, metrics.length - midPoint) * 7) + 15;
  }
  
  createSummaryCard(pdf, x, y, width, height, title, value, color) {
    // Card Background
    pdf.setFillColor(250, 250, 250);
    pdf.roundedRect(x, y, width, height, 3, 3, 'F');
    
    // Card Border
    pdf.setDrawColor(...color);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(x, y, width, height, 3, 3);
    
    // Title
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 100, 100);
    pdf.text(title, x + width / 2, y + 10, { align: 'center' });
    
    // Value
    pdf.setFontSize(14);
    pdf.setTextColor(...color);
    pdf.text(value, x + width / 2, y + 22, { align: 'center' });
    
    // Status Indicator
    if (title === 'NET BALANCE') {
      pdf.setFontSize(7);
      pdf.setTextColor(100, 100, 100);
      const status = parseFloat(value.replace(/[₹,]/g, '')) >= 0 ? 'Profit' : 'Loss';
      pdf.text(status, x + width / 2, y + 30, { align: 'center' });
    }
  }
  
  // ========== TRANSACTIONS TABLE ==========
  addTransactionsTable(pdf, transactions, yPosition) {
    const pageWidth = 210;
    const margin = 20;
    const tableWidth = pageWidth - (margin * 2);
    
    // Check for page break
    if (yPosition > 240) {
      pdf.addPage();
      yPosition = 25;
      this.addReportHeader(pdf, 'Transaction Details', new Date(), new Date());
    }
    
    // Section Title
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.setTextColor(45, 64, 89);
    pdf.text('Transaction Details', margin, yPosition);
    yPosition += 8;
    
    // Column Definitions
    const columns = [
      { header: 'Date', width: 25 },
      { header: 'Type', width: 25 },
      { header: 'Category', width: 40 },
      { header: 'Amount', width: 35 },
      { header: 'Description', width: 65 }
    ];
    
    // Table Header
    const headerHeight = 10;
    let xPos = margin;
    
    // Header Background
    pdf.setFillColor(45, 64, 89);
    pdf.rect(margin, yPosition, tableWidth, headerHeight, 'F');
    
    // Header Text
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(255, 255, 255);
    
    columns.forEach(col => {
      pdf.text(col.header, xPos + 2, yPosition + 7);
      xPos += col.width;
    });
    
    yPosition += headerHeight;
    
    // Table Rows
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    const rowHeight = 9;
    
    transactions.slice(0, 20).forEach((transaction, index) => {
      // Check for page break
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 25;
        this.addReportHeader(pdf, 'Transaction Details (Continued)', new Date(), new Date());
        yPosition = 45;
        
        // Draw header again
        pdf.setFillColor(45, 64, 89);
        pdf.rect(margin, yPosition, tableWidth, headerHeight, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(255, 255, 255);
        xPos = margin;
        columns.forEach(col => {
          pdf.text(col.header, xPos + 2, yPosition + 7);
          xPos += col.width;
        });
        yPosition += headerHeight;
        pdf.setFont('helvetica', 'normal');
      }
      
      // Row background
      if (index % 2 === 0) {
        pdf.setFillColor(248, 249, 250);
        pdf.rect(margin, yPosition, tableWidth, rowHeight, 'F');
      }
      
      // Row data
      xPos = margin;
      
      // Date
      let dateStr = 'N/A';
      if (transaction.date) {
        try {
          const date = typeof transaction.date === 'string' ? parseISO(transaction.date) : new Date(transaction.date);
          if (isValid(date)) {
            dateStr = format(date, 'dd/MM/yy');
          }
        } catch (e) {}
      }
      pdf.setTextColor(50, 50, 50);
      pdf.text(dateStr, xPos + 2, yPosition + 6);
      xPos += columns[0].width;
      
      // Type with colored badge
      const type = transaction.type === 'income' ? 'Income' : 'Expense';
      if (transaction.type === 'income') {
        pdf.setTextColor(76, 175, 80); // Green
      } else {
        pdf.setTextColor(244, 67, 54); // Red
      }
      pdf.text(type, xPos + 2, yPosition + 6);
      xPos += columns[1].width;
      
      // Category
      pdf.setTextColor(50, 50, 50);
      const category = this.truncateText(transaction.category || transaction.source || 'Other', 20);
      pdf.text(category, xPos + 2, yPosition + 6);
      xPos += columns[2].width;
      
      // Amount
      const amount = Number(transaction.amount || 0);
      const amountStr = transaction.type === 'income' ? 
        `+${this.formatCurrency(amount)}` : 
        `-${this.formatCurrency(amount)}`;
      
      if (transaction.type === 'income') {
        pdf.setTextColor(76, 175, 80); // Green
      } else {
        pdf.setTextColor(244, 67, 54); // Red
      }
      pdf.text(amountStr, xPos + 2, yPosition + 6);
      xPos += columns[3].width;
      
      // Description
      pdf.setTextColor(100, 100, 100);
      const desc = this.truncateText(transaction.description || '', 40);
      pdf.text(desc, xPos + 2, yPosition + 6);
      
      yPosition += rowHeight;
    });
    
    // Transaction Count
    if (transactions.length > 20) {
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.text(`* Showing 20 of ${transactions.length} transactions`, margin, yPosition + 5);
      yPosition += 10;
    }
    
    return yPosition + 10;
  }
  
  // ========== MONTHLY ANALYTICS ==========
  addMonthlyAnalytics(pdf, monthlyData, yPosition) {
    const pageWidth = 210;
    const margin = 20;
    
    // Section Title
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.setTextColor(45, 64, 89);
    pdf.text('Monthly Performance', margin, yPosition);
    yPosition += 8;
    
    // Column Definitions
    const columns = [
      { header: 'Month', width: 30 },
      { header: 'Income', width: 40 },
      { header: 'Expense', width: 40 },
      { header: 'Balance', width: 40 },
      { header: 'Savings %', width: 30 }
    ];
    
    const tableWidth = columns.reduce((sum, col) => sum + col.width, 0);
    const headerHeight = 10;
    
    // Table Header
    pdf.setFillColor(0, 150, 136); // Teal
    pdf.rect(margin, yPosition, tableWidth, headerHeight, 'F');
    
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(255, 255, 255);
    
    let xPos = margin;
    columns.forEach(col => {
      pdf.text(col.header, xPos + 2, yPosition + 7);
      xPos += col.width;
    });
    
    yPosition += headerHeight;
    
    // Table Rows
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    const rowHeight = 9;
    
    monthlyData.slice(0, 12).forEach((item, index) => {
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 25;
        this.addReportHeader(pdf, 'Monthly Analytics (Continued)', new Date(), new Date());
        yPosition = 45;
        
        // Draw header again
        pdf.setFillColor(0, 150, 136);
        pdf.rect(margin, yPosition, tableWidth, headerHeight, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(255, 255, 255);
        xPos = margin;
        columns.forEach(col => {
          pdf.text(col.header, xPos + 2, yPosition + 7);
          xPos += col.width;
        });
        yPosition += headerHeight;
        pdf.setFont('helvetica', 'normal');
      }
      
      // Row background
      if (index % 2 === 0) {
        pdf.setFillColor(248, 249, 250);
        pdf.rect(margin, yPosition, tableWidth, rowHeight, 'F');
      }
      
      // Row data
      xPos = margin;
      
      // Month
      pdf.setTextColor(50, 50, 50);
      pdf.text(item.month || 'N/A', xPos + 2, yPosition + 6);
      xPos += columns[0].width;
      
      // Income
      const income = Number(item.totalIncome || item.income || 0);
      pdf.setTextColor(76, 175, 80); // Green
      pdf.text(this.formatCurrency(income), xPos + 2, yPosition + 6);
      xPos += columns[1].width;
      
      // Expense
      const expense = Number(item.totalExpense || item.expense || 0);
      pdf.setTextColor(244, 67, 54); // Red
      pdf.text(this.formatCurrency(expense), xPos + 2, yPosition + 6);
      xPos += columns[2].width;
      
      // Balance
      const balance = Number(item.balance || (income - expense));
      if (balance >= 0) {
        pdf.setTextColor(76, 175, 80); // Green
      } else {
        pdf.setTextColor(244, 67, 54); // Red
      }
      pdf.text(this.formatCurrency(balance), xPos + 2, yPosition + 6);
      xPos += columns[3].width;
      
      // Savings %
      const savingsRate = income > 0 ? ((balance / income) * 100).toFixed(1) : '0.0';
      pdf.setTextColor(100, 100, 100);
      pdf.text(`${savingsRate}%`, xPos + 2, yPosition + 6);
      
      yPosition += rowHeight;
    });
    
    return yPosition + 15;
  }
  
  // ========== CATEGORY BREAKDOWN ==========
  addCategoryBreakdown(pdf, categoryData, yPosition) {
    const pageWidth = 210;
    const margin = 20;
    
    // Section Title
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.setTextColor(45, 64, 89);
    pdf.text('Expense Categories', margin, yPosition);
    yPosition += 8;
    
    // Column Definitions
    const columns = [
      { header: 'Category', width: 100 },
      { header: 'Amount', width: 50 },
      { header: 'Percentage', width: 40 }
    ];
    
    const tableWidth = columns.reduce((sum, col) => sum + col.width, 0);
    const headerHeight = 10;
    
    // Table Header
    pdf.setFillColor(156, 39, 176); // Purple
    pdf.rect(margin, yPosition, tableWidth, headerHeight, 'F');
    
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(255, 255, 255);
    
    let xPos = margin;
    columns.forEach(col => {
      pdf.text(col.header, xPos + 2, yPosition + 7);
      xPos += col.width;
    });
    
    yPosition += headerHeight;
    
    // Table Rows
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    const rowHeight = 9;
    
    categoryData.slice(0, 15).forEach((item, index) => {
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 25;
        this.addReportHeader(pdf, 'Category Breakdown (Continued)', new Date(), new Date());
        yPosition = 45;
        
        // Draw header again
        pdf.setFillColor(156, 39, 176);
        pdf.rect(margin, yPosition, tableWidth, headerHeight, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(255, 255, 255);
        xPos = margin;
        columns.forEach(col => {
          pdf.text(col.header, xPos + 2, yPosition + 7);
          xPos += col.width;
        });
        yPosition += headerHeight;
        pdf.setFont('helvetica', 'normal');
      }
      
      // Row background
      if (index % 2 === 0) {
        pdf.setFillColor(248, 249, 250);
        pdf.rect(margin, yPosition, tableWidth, rowHeight, 'F');
      }
      
      // Row data
      xPos = margin;
      
      // Category
      pdf.setTextColor(50, 50, 50);
      const category = this.truncateText(item.category || item.name || 'Other', 40);
      pdf.text(category, xPos + 2, yPosition + 6);
      xPos += columns[0].width;
      
      // Amount
      const amount = Number(item.totalAmount || item.value || 0);
      pdf.setTextColor(156, 39, 176); // Purple
      pdf.text(this.formatCurrency(amount), xPos + 2, yPosition + 6);
      xPos += columns[1].width;
      
      // Percentage
      const percentage = Number(item.percentage || 0);
      pdf.setTextColor(100, 100, 100);
      pdf.text(`${percentage.toFixed(1)}%`, xPos + 2, yPosition + 6);
      
      yPosition += rowHeight;
    });
    
    return yPosition + 10;
  }
  
  // ========== PROFESSIONAL FOOTER ==========
  addProfessionalFooter(pdf, user) {
    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 20;
    
    // Footer background
    pdf.setFillColor(45, 64, 89);
    pdf.rect(0, pageHeight - 25, pageWidth, 25, 'F');
    
    // Footer text
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(255, 255, 255);
    
    // Left: Contact info
    pdf.text('Expense Tracker Pro', margin, pageHeight - 18);
    pdf.text('contact@expensetracker.in', margin, pageHeight - 12);
    
    // Center: Confidential notice
    pdf.text('CONFIDENTIAL', pageWidth / 2, pageHeight - 18, { align: 'center' });
    pdf.text('For authorized use only', pageWidth / 2, pageHeight - 12, { align: 'center' });
    
    // Right: Page info
    const pageCount = pdf.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      pdf.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 15, { align: 'right' });
    }
    
    // Bottom line
    pdf.setDrawColor(0, 184, 169);
    pdf.setLineWidth(0.5);
    pdf.line(margin, pageHeight - 5, pageWidth - margin, pageHeight - 5);
  }
  
  // ========== UTILITY FUNCTIONS ==========
  formatCurrency(amount) {
    const num = Number(amount) || 0;
    if (num >= 10000000) {
      return `₹${(num / 10000000).toFixed(2)} Cr`;
    } else if (num >= 100000) {
      return `₹${(num / 100000).toFixed(2)} L`;
    } else if (num >= 1000) {
      return `₹${(num / 1000).toFixed(2)} K`;
    } else {
      return `₹${num.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`;
    }
  }
  
  truncateText(text, maxLength) {
    if (!text || typeof text !== 'string') return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }
  
  // ========== PUBLIC METHODS ==========
  exportIncomeReport(data, filename) {
    const safeData = {
      ...data,
      title: 'Income Analysis Report'
    };
    
    return this.exportFinancialReport(
      safeData,
      filename || `income_report_${format(new Date(), 'dd-MMM-yyyy')}.pdf`,
      'Income Report'
    );
  }
  
  exportExpenseReport(data, filename) {
    const safeData = {
      ...data,
      title: 'Expense Analysis Report'
    };
    
    return this.exportFinancialReport(
      safeData,
      filename || `expense_report_${format(new Date(), 'dd-MMM-yyyy')}.pdf`,
      'Expense Report'
    );
  }
  
  exportAnalyticsReport(data, filename) {
    const safeData = {
      ...data,
      title: 'Financial Analytics Report',
      monthlyData: Array.isArray(data.monthlyData) ? data.monthlyData : [],
      categoryData: Array.isArray(data.categoryData) ? data.categoryData : [],
      transactions: Array.isArray(data.transactions) ? data.transactions : []
    };
    
    return this.exportFinancialReport(
      safeData,
      filename || `analytics_report_${format(new Date(), 'dd-MMM-yyyy')}.pdf`,
      'Analytics Report'
    );
  }
  
  exportTransactionReport(data, filename) {
    const safeData = {
      ...data,
      title: 'Transaction History Report'
    };
    
    return this.exportFinancialReport(
      safeData,
      filename || `transactions_${format(new Date(), 'dd-MMM-yyyy')}.pdf`,
      'Transaction Report'
    );
  }
}

export const pdfExportService = new PDFExportService();
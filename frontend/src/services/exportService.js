// exportService.js
import { format } from 'date-fns';
import { incomeService, expenseService } from './index';

class ExportService {
  
  async getExportData(startDate, endDate) {
    try {
      // Fetch data based on date range
      const [expensesRes, incomesRes] = await Promise.allSettled([
        expenseService.getExpensesByDateRange(
          format(startDate, 'yyyy-MM-dd'),
          format(endDate, 'yyyy-MM-dd')
        ),
        incomeService.getIncomesByDateRange(
          format(startDate, 'yyyy-MM-dd'),
          format(endDate, 'yyyy-MM-dd')
        )
      ]);
      
      let expenses = [];
      let incomes = [];
      
      if (expensesRes.status === 'fulfilled' && expensesRes.value?.data) {
        expenses = Array.isArray(expensesRes.value.data) ? expensesRes.value.data : [];
      }
      
      if (incomesRes.status === 'fulfilled' && incomesRes.value?.data) {
        incomes = Array.isArray(incomesRes.value.data) ? incomesRes.value.data : [];
      }
      
      // Get user info
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      // Calculate totals
      const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
      const totalIncome = incomes.reduce((sum, inc) => sum + (inc.amount || 0), 0);
      const netBalance = totalIncome - totalExpenses;
      
      // Combine transactions
      const transactions = [
        ...expenses.map(exp => ({
          ...exp,
          type: 'Expense',
          displayAmount: `-₹${(exp.amount || 0).toFixed(2)}`,
          signedAmount: -(exp.amount || 0)
        })),
        ...incomes.map(inc => ({
          ...inc,
          type: 'Income',
          category: inc.source,
          displayAmount: `+₹${(inc.amount || 0).toFixed(2)}`,
          signedAmount: inc.amount || 0
        }))
      ].sort((a, b) => new Date(b.date) - new Date(a.date));
      
      return {
        user,
        expenses,
        incomes,
        transactions,
        summary: {
          totalExpenses,
          totalIncome,
          netBalance,
          expenseCount: expenses.length,
          incomeCount: incomes.length,
          totalTransactions: transactions.length,
          startDate: format(startDate, 'dd/MM/yyyy'),
          endDate: format(endDate, 'dd/MM/yyyy')
        }
      };
      
    } catch (error) {
      console.error('Error fetching export data:', error);
      throw error;
    }
  }
  
  exportToCSV(data, filename = `expense_data_${format(new Date(), 'dd-MM-yyyy')}.csv`) {
  const { transactions, summary, user } = data;
  
  // Create a well-formatted CSV with sections
  const csvLines = [];
  
  // 1. HEADER SECTION
  csvLines.push('EXPENSE TRACKER - DATA EXPORT');
  csvLines.push(`Generated: ${format(new Date(), 'dd/MM/yyyy HH:mm:ss')}`);
  csvLines.push(`User: ${user.name || 'N/A'} (${user.email || 'N/A'})`);
  csvLines.push(`Period: ${summary.startDate} to ${summary.endDate}`);
  csvLines.push('');
  
  // 2. SUMMARY SECTION
  csvLines.push('FINANCIAL SUMMARY');
  csvLines.push('Metric,Amount,Count');
  csvLines.push(`Total Income,₹${summary.totalIncome.toFixed(2)},${summary.incomeCount}`);
  csvLines.push(`Total Expenses,₹${summary.totalExpenses.toFixed(2)},${summary.expenseCount}`);
  csvLines.push(`Net Balance,₹${summary.netBalance.toFixed(2)},${summary.totalTransactions}`);
  csvLines.push('');
  
  // 3. TRANSACTIONS HEADER
  csvLines.push('TRANSACTION DETAILS');
  csvLines.push('Date,Type,Category/Source,Amount (₹),Description,Payment Method,Status');
  
  // 4. TRANSACTIONS DATA (formatted for Excel)
  transactions.forEach(t => {
    const row = [
      t.date || '',
      t.type || '',
      t.category || t.source || '',
      t.type === 'Expense' ? `-${(t.amount || 0).toFixed(2)}` : `+${(t.amount || 0).toFixed(2)}`,
      `"${(t.description || '').replace(/"/g, '""')}"`, // Escape quotes for CSV
      t.paymentMethod || '',
      t.status || 'Completed'
    ];
    csvLines.push(row.join(','));
  });
  
  // 5. FOOTER
  csvLines.push('');
  csvLines.push('NOTES:');
  csvLines.push('1. Amounts in Indian Rupees (₹)');
  csvLines.push('2. Negative amounts indicate expenses');
  csvLines.push('3. Positive amounts indicate income');
  csvLines.push('4. Data exported from Expense Tracker App');
  
  const csvContent = csvLines.join('\n');
  
  // Download with BOM for Excel UTF-8 support
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvContent], { 
    type: 'text/csv;charset=utf-8' 
  });
  
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
  
  exportToJSON(data, filename = `expense_data_${format(new Date(), 'dd-MM-yyyy')}.json`) {
    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
  
  generatePDF(data) {
    // PDF generation code similar to above
    // You can use jsPDF or html2pdf libraries here
  }
}

export const exportService = new ExportService();
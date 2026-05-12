// exportUtils.js
import { format } from 'date-fns';
import { exportService } from '../services/exportService';
import { pdfExportService } from '../services/pdfExportService';

export const exportUtils = {
  
  async exportData(type, data, options = {}) {
    const { 
      component = 'data', 
      filename = `${component}_${format(new Date(), 'dd-MM-yyyy')}`,
      title = `${component.charAt(0).toUpperCase() + component.slice(1)} Export`
    } = options;
    
    try {
      if (type === 'csv') {
        return this.exportToCSV(data, filename, title);
      } else if (type === 'pdf') {
        return this.exportToPDF(data, filename, title);
      } else {
        throw new Error('Unsupported export type');
      }
    } catch (error) {
      console.error(`Export failed (${type}):`, error);
      throw error;
    }
  },
  
  exportToCSV(data, filename, title) {
    // Use the existing exportService or create CSV directly
    const csvData = this.formatDataForCSV(data, title);
    const bom = '\uFEFF';
    const blob = new Blob([bom + csvData], { 
      type: 'text/csv;charset=utf-8' 
    });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    return true;
  },
  
  exportToPDF(data, filename, title) {
    return pdfExportService.exportDataToPDF(data, `${filename}.pdf`, { title });
  },
  
  formatDataForCSV(data, title) {
    let csvLines = [];
    
    // Header
    csvLines.push(title.toUpperCase());
    csvLines.push(`Exported: ${format(new Date(), 'dd/MM/yyyy HH:mm:ss')}`);
    csvLines.push('');
    
    // Add data based on structure
    if (Array.isArray(data)) {
      // Array of objects
      if (data.length > 0) {
        const headers = Object.keys(data[0]);
        csvLines.push(headers.join(','));
        
        data.forEach(item => {
          const row = headers.map(header => {
            const value = item[header];
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
          });
          csvLines.push(row.join(','));
        });
      }
    }
    
    return csvLines.join('\n');
  },
  
  formatCurrencyForExport(amount) {
    if (amount === null || amount === undefined) return '0.00';
    const num = parseFloat(amount);
    return isNaN(num) ? '0.00' : num.toFixed(2);
  }
};
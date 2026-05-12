import api from './api';

export const analyticsService = {
  getCategorySummary: (startDate, endDate) =>
    api.get('/analytics/category-summary', { params: { startDate, endDate } }),
  getMonthlySummary: (months = 6) =>
    api.get('/analytics/monthly-summary', { params: { months } }),
  getCurrentBalance: () => api.get('/analytics/balance'),
  getDashboardStats: () => api.get('/analytics/dashboard-stats')
};
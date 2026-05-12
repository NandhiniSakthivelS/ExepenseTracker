import api from './api';

export const incomeService = {
  getAllIncomes: () => api.get('/incomes'),
  getIncomeById: (id) => api.get(`/incomes/${id}`),
  createIncome: (incomeData) => api.post('/incomes', incomeData),
  updateIncome: (id, incomeData) => api.put(`/incomes/${id}`, incomeData),
  deleteIncome: (id) => api.delete(`/incomes/${id}`),
  getIncomesByDateRange: (startDate, endDate) => 
    api.get('/incomes/date-range', { params: { startDate, endDate } }),
  getTotalIncome: (startDate, endDate) =>
    api.get('/incomes/total', { params: { startDate, endDate } })
};
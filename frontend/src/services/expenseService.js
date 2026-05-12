import api from './api';

export const expenseService = {
  getAllExpenses: () => api.get('/expenses'),
  getExpenseById: (id) => api.get(`/expenses/${id}`),
  createExpense: (expenseData) => api.post('/expenses', expenseData),
  updateExpense: (id, expenseData) => api.put(`/expenses/${id}`, expenseData),
  deleteExpense: (id) => api.delete(`/expenses/${id}`),
  getExpensesByDateRange: (startDate, endDate) => 
    api.get('/expenses/date-range', { params: { startDate, endDate } }),
  getTotalExpense: (startDate, endDate) =>
    api.get('/expenses/total', { params: { startDate, endDate } })
};
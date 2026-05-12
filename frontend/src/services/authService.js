import api from './api';

export const authService = {
  register: (userData) => api.post('/auth/register', userData),
  login: (email, password) => api.post('/auth/login', { email, password }),
  getUser: (id) => api.get(`/auth/user/${id}`),
  updateUser: (id, userData) => api.put(`/auth/user/${id}`, userData)
};



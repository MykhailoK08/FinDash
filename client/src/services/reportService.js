import api from './api';

export const getMonthlyReport = (month) => api.get('/reports/monthly', { params: { month } }).then((r) => r.data);
export const getCategoryReport = (params) => api.get('/reports/category', { params }).then((r) => r.data);
export const getYearlyReport = (year) => api.get('/reports/yearly', { params: { year } }).then((r) => r.data);

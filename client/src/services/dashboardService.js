import api from './api';

export const getDashboardData = () => api.get('/dashboard').then((r) => r.data);

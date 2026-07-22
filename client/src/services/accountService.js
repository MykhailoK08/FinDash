import api from './api';

export const getAccounts = () => api.get('/accounts').then((r) => r.data);
export const getAccount = (id) => api.get(`/accounts/${id}`).then((r) => r.data);
export const deleteAccount = (id) => api.delete(`/accounts/${id}`).then((r) => r.data);

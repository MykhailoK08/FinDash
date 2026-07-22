import api from './api';

export const previewBankData = () => api.get('/bank/preview').then((r) => r.data);
export const importDemoBankData = () => api.post('/bank/import-demo').then((r) => r.data);

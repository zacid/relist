import api from './client';
export const createCheckout = (data) => api.post('/payments/checkout', data);

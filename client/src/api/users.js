import api from './client';
export const getMe = () => api.get('/users/me');
export const getUser = (id) => api.get(`/users/${id}`);

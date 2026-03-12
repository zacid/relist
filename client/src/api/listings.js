import api from './client';
export const getListings = (params) => api.get('/listings', { params });
export const getListing = (id) => api.get(`/listings/${id}`);
export const createListing = (data) => api.post('/listings', data);
export const updateListing = (id, data) => api.patch(`/listings/${id}`, data);
export const deleteListing = (id) => api.delete(`/listings/${id}`);

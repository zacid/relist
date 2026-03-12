import api from './client';
export const makeOffer = (data) => api.post('/offers', data);
export const getListingOffers = (listingId) => api.get(`/offers/listing/${listingId}`);
export const getMyOffers = () => api.get('/offers/mine');
export const respondToOffer = (id, data) => api.patch(`/offers/${id}`, data);

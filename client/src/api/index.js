import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authApi = {
  register: d => api.post('/auth/register', d),
  login: d => api.post('/auth/login', d),
  me: () => api.get('/auth/me'),
}

export const listingsApi = {
  getAll: params => api.get('/listings', { params }),
  getOne: id => api.get(`/listings/${id}`),
  create: data => api.post('/listings', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.patch(`/listings/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: id => api.delete(`/listings/${id}`),
  bySeller: userId => api.get(`/listings/seller/${userId}`),
}

export const offersApi = {
  create: d => api.post('/offers', d),
  updateStatus: (id, status) => api.patch(`/offers/${id}/status`, { status }),
  forListing: listingId => api.get(`/offers/listing/${listingId}`),
  mySent: () => api.get('/offers/my/sent'),
  myReceived: () => api.get('/offers/my/received'),
}

export const paymentsApi = {
  checkout: d => api.post('/payments/checkout', d),
  verify: sessionId => api.get(`/payments/verify/${sessionId}`),
}

export const usersApi = {
  get: id => api.get(`/users/${id}`),
  dashboard: () => api.get('/users/me/dashboard'),
}

export default api

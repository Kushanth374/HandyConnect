import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ---- Auth ----
export const authAPI = {
  registerCustomer: (data) => api.post('/auth/register/customer', data),
  registerProvider: (formData) => api.post('/auth/register/provider', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// ---- Customer ----
export const customerAPI = {
  searchProviders: (params) => api.get('/providers/search', { params }),
  getProviderProfile: (id) => api.get(`/providers/${id}`),
  createBooking: (data) => api.post('/bookings', data),
  getMyBookings: (params) => api.get('/my-bookings', { params }),
  addReview: (id, data) => api.post(`/bookings/${id}/review`, data),
  payBooking: (id, data) => api.post(`/bookings/${id}/pay`, data),
};

// ---- Bookings & Chat ----
export const bookingAPI = {
  getBookingMessages: (id) => api.get(`/bookings/${id}/messages`),
  sendBookingMessage: (id, text) => api.post(`/bookings/${id}/messages`, { text }),
  cancelBooking: (id, reason) => api.put(`/bookings/${id}/cancel`, { reason }),
  rescheduleBooking: (id, data) => api.put(`/bookings/${id}/reschedule`, data),
};

// ---- Notifications ----
export const notificationAPI = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

// ---- Provider ----
export const providerAPI = {
  getDashboard: () => api.get('/provider/dashboard'),
  getBookings: (params) => api.get('/provider/bookings', { params }),
  updateBookingStatus: (id, data) => api.put(`/provider/bookings/${id}/status`, data),
  updateProfile: (data) => api.put('/provider/profile', data),
  getServiceCharges: () => api.get('/provider/service-charges'),
  addServiceCharge: (data) => api.post('/provider/service-charges', data),
  deleteServiceCharge: (id) => api.delete(`/provider/service-charges/${id}`),
  sendBookingMessage: (id, text) => api.post(`/bookings/${id}/messages`, { text }),
};

// ---- Admin ----
export const adminAPI = {
  getAnalytics: () => api.get('/admin/analytics'),
  getVerifications: (params) => api.get('/admin/verifications', { params }),
  updateVerification: (id, data) => api.put(`/admin/verifications/${id}`, data),
  getCategories: () => api.get('/categories'),
  createCategory: (data) => api.post('/admin/categories', data),
  resolveDispute: (id, data) => api.put(`/admin/disputes/${id}`, data),
  getAllUsers: (params) => api.get('/admin/users', { params }),
  toggleAccount: (id) => api.put(`/admin/users/${id}/toggle`),
  getAllBookings: (params) => api.get('/admin/bookings', { params }),
  getFlaggedReviews: () => api.get('/admin/flagged-reviews'),
};

// ---- AI ----
export const aiAPI = {
  categorizeRequest: (description) => api.post('/ai/categorize', { description }),
  getRankedProviders: (params) => api.get('/ai/ranked-providers', { params }),
  diagnoseImage: () => api.post('/ai/diagnose-image'),
  estimatePrice: (data) => api.post('/ai/estimate-price', data),
};

export default api;
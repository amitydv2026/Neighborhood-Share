import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ns_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle expired/invalid tokens globally:
// Clear session and redirect to login so users are never silently broken.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ns_user');
      localStorage.removeItem('ns_token');
      // Only redirect if not already on an auth page
      const isAuthPage =
        window.location.pathname === '/login' ||
        window.location.pathname === '/register';
      if (!isAuthPage) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// Items
export const getItems = (params) => api.get('/items', { params });
export const getItemById = (id) => api.get(`/items/${id}`);
export const getMyItems = () => api.get('/items/my');
export const createItem = (data) => api.post('/items', data);
export const updateItem = (id, data) => api.put(`/items/${id}`, data);
export const deleteItem = (id) => api.delete(`/items/${id}`);

// Requests
export const createRequest = (data) => api.post('/requests', data);
export const getMyRequests = () => api.get('/requests/my');
export const getReceivedRequests = () => api.get('/requests/received');
export const acceptRequest = (id) => api.put(`/requests/${id}/accept`);
export const rejectRequest = (id) => api.put(`/requests/${id}/reject`);
export const returnRequest = (id) => api.put(`/requests/${id}/return`);

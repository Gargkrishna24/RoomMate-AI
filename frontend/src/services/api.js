import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Convenience helpers (requested)
export const getMatches = () => api.get('/matches/');
export const generateMatches = () => api.post('/matches/generate');
export const getMe = () => api.get('/users/me');

export const createConnection = (receiver_id) => api.post('/connections', { receiver_id });
export const getIncomingConnections = () => api.get('/connections/incoming');
export const acceptConnection = (connection_id) => api.post(`/connections/${connection_id}/accept`);
export const declineConnection = (connection_id) => api.post(`/connections/${connection_id}/decline`);
export const getConnectedUsers = () => api.get('/connections/connected');
export const getNotificationCount = () => api.get('/connections/notifications/count');

export const getMessages = (with_user_id, mark_read = true) =>
  api.get('/messages', { params: { with_user_id, mark_read } });
export const sendMessage = (receiver_id, message) => api.post('/messages', { receiver_id, message });

export default api;

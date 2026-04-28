import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const reportLostItem = (data) => API.post('/items/lost', data);
export const reportFoundItem = (data) => API.post('/items/found', data);
export const getMyLostItems = () => API.get('/items/lost');
export const getMyFoundItems = () => API.get('/items/found');
export const getMatches = () => API.get('/items/matches');
export const getNotifications = () => API.get('/items/notifications');
export const markNotificationRead = (id) => API.patch(`/items/notifications/${id}/read`);
export const verifyOwnership = (matchId, data) => API.post(`/items/verify/${matchId}`, data);
export const acceptHandover = (matchId) => API.post(`/items/handover/${matchId}/accept`);
export const declineHandover = (matchId) => API.post(`/items/handover/${matchId}/decline`);
export const getMessages = (matchId) => API.get(`/chat/${matchId}`);
export const sendMessage = (data) => API.post('/chat/send', data);

export default API;
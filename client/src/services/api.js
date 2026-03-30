import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateInterests: (interests) => api.put('/auth/interests', { interests }),
  toggleBookmark: (courseId) => api.post(`/auth/bookmark/${courseId}`),
};

// Courses
export const coursesAPI = {
  getAll: (params) => api.get('/courses', { params }),
  getById: (id) => api.get(`/courses/${id}`),
  getRecommended: () => api.get('/courses/recommended'),
};

// Progress
export const progressAPI = {
  getAll: () => api.get('/progress'),
  getCourseProgress: (courseId) => api.get(`/progress/${courseId}`),
  updateProgress: (data) => api.post('/progress/update', data),
  getAnalytics: () => api.get('/progress/analytics'),
};

// Notes
export const notesAPI = {
  getNotes: (courseId) => api.get(`/notes/${courseId}`),
  createNote: (data) => api.post('/notes', data),
  deleteNote: (id) => api.delete(`/notes/${id}`),
};

// AI
export const aiAPI = {
  chat: (message) => api.post('/ai/chat', { message }),
  getHistory: () => api.get('/ai/history'),
  clearHistory: () => api.delete('/ai/history'),
};

export default api;

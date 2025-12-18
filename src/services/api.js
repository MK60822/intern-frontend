import axios from 'axios';

// Create an Axios instance with baseURL
const api = axios.create({
  baseURL: 'https://intern-back-iaot.onrender.com/api',
});

// Request interceptor to add token to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;


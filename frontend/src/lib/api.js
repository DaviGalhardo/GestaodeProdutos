import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('stockcontrol_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
    localStorage.removeItem('stockcontrol_token');
    window.dispatchEvent(new Event('stockcontrol:session-expired'));
  }
  return Promise.reject(error);
});

export const apiError = (error) => error.response?.data?.error || (error.request ? 'Não foi possível conectar à API.' : 'Ocorreu um erro inesperado.');
export default api;

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('los_andes_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('los_andes_token');
      localStorage.removeItem('los_andes_usuario');
    }
    return Promise.reject(error);
  },
);

export function mensajeError(error) {
  const mensaje = error?.response?.data?.message;
  if (Array.isArray(mensaje)) return mensaje.join('. ');
  return mensaje || 'No se pudo conectar con el servidor.';
}

export default api;

import axios from 'axios';

export const SESSION_KEYS = ['token', 'username', 'role'];

const api = axios.create({
  baseURL:
    process.env.REACT_APP_API_URL ||
    'https://bizanalyzer-backend.onrender.com/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 90000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.startsWith('/auth/');
    if (!isLogin && error.response?.status === 401) {
      window.dispatchEvent(new Event('session-expired'));
    }
    return Promise.reject(error);
  }
);

export const errorMessage = (error, fallback) =>
  error.response?.data?.message || error.response?.data?.error || fallback;

// The free server sleeps when idle. Calling it early hides part of the wait.
export const wakeServer = () => api.get('/auth/health').catch(() => {});

// Loads every page of a paged endpoint.
export async function fetchAll(path, params = {}) {
  const rows = [];
  for (let page = 0; ; page += 1) {
    const { data } = await api.get(path, { params: { ...params, page, size: 1000 } });
    const content = data?.content || [];
    rows.push(...content);
    if (!content.length || page + 1 >= (data.totalPages || 0)) return rows;
  }
}

export const fetchAllProducts = () => fetchAll('/products');

export default api;

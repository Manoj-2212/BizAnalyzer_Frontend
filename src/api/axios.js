import axios from 'axios';

export const SESSION_KEYS = ['token', 'username', 'role'];

const api = axios.create({
  baseURL:
    process.env.REACT_APP_API_URL ||
    'https://bizanalyzer-backend.onrender.com/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isLogin = error.config?.url?.startsWith('/auth/');
    // ACCESS_DENIED means "signed in, but not allowed", so keep the session.
    const notAllowed = error.response?.data?.errorCode === 'ACCESS_DENIED';

    if (!isLogin && (status === 401 || (status === 403 && !notAllowed))) {
      window.dispatchEvent(new Event('session-expired'));
    }
    return Promise.reject(error);
  }
);

// Loads every page of a paged endpoint.
export async function fetchAll(path, pageSize = 1000) {
  const rows = [];
  for (let page = 0; ; page += 1) {
    const { data } = await api.get(path, { params: { page, size: pageSize } });
    if (Array.isArray(data)) return data;
    const content = data?.content || [];
    rows.push(...content);
    if (!content.length || page + 1 >= (data.totalPages || 0)) return rows;
  }
}

export default api;

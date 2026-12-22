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

const announce = (waking) =>
  window.dispatchEvent(new CustomEvent('server-waking', { detail: waking }));

const pause = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let waking = null;

/**
 * The free server sleeps when idle. While it starts, it refuses the browser's
 * permission check, so every normal request fails at once. This asks with a
 * plain request, which needs no such check, until the server answers.
 */
export function wakeServer() {
  waking = waking || (async () => {
    const giveUp = Date.now() + 150000;
    const notice = setTimeout(() => announce(true), 2500);
    try {
      while (Date.now() < giveUp) {
        try {
          const response = await fetch(`${api.defaults.baseURL}/auth/health`, { cache: 'no-store' });
          if (response.ok) return true;
        } catch { /* still starting */ }
        await pause(2500);
      }
      return false;
    } finally {
      clearTimeout(notice);
      announce(false);
      waking = null;
    }
  })();
  return waking;
}

// Repeating these is safe. A sale is never sent twice.
const canRepeat = (config) =>
  config && !config.repeated && (config.method === 'get' || config.url === '/auth/login');

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const unreachable = !error.response || [502, 503, 504].includes(error.response.status);
    if (unreachable && navigator.onLine && canRepeat(error.config) && await wakeServer()) {
      return api({ ...error.config, repeated: true });
    }
    const isLogin = error.config?.url?.startsWith('/auth/');
    if (!isLogin && error.response?.status === 401) {
      window.dispatchEvent(new Event('session-expired'));
    }
    return Promise.reject(error);
  }
);

export const errorMessage = (error, fallback) =>
  error.response?.data?.message || error.response?.data?.error || fallback;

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

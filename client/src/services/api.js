import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000
});

export const TOKEN_KEY = 'admin_access_token';
export const REFRESH_KEY = 'admin_refresh_token';

api.interceptors.request.use(config => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {}
  return config;
});

let refreshing = null;

api.interceptors.response.use(
  response => response,
  async error => {
    const original = error.config;
    const url = original?.url || '';
    const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/refresh');
    if (error.response?.status === 401 && !original._retry && !isAuthEndpoint) {
      original._retry = true;
      try {
        let savedRefresh = '';
        try {
          savedRefresh = localStorage.getItem(REFRESH_KEY) || '';
        } catch {}
        refreshing = refreshing || api.post('/auth/refresh', savedRefresh ? { refreshToken: savedRefresh } : {});
        const refreshRes = await refreshing;
        refreshing = null;
        const nextToken = refreshRes.data?.data?.accessToken;
        const nextRefresh = refreshRes.data?.data?.refreshToken;
        try {
          if (nextToken) localStorage.setItem(TOKEN_KEY, nextToken);
          if (nextRefresh) localStorage.setItem(REFRESH_KEY, nextRefresh);
        } catch {}
        if (nextToken) {
          original.headers = original.headers || {};
          original.headers.Authorization = `Bearer ${nextToken}`;
        }
        return api(original);
      } catch {
        refreshing = null;
        try {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(REFRESH_KEY);
        } catch {}
      }
    }
    return Promise.reject(error);
  }
);

export const fetchJson = async (url, params) => {
  const res = await api.get(url, { params });
  return res.data?.data;
};

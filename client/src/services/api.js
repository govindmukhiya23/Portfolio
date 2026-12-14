import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000
});

export const TOKEN_KEY = 'admin_access_token';

api.interceptors.request.use(config => {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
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
    if (error.response?.status === 401 && !original._retry && !original.url?.includes('/auth/')) {
      original._retry = true;
      try {
        refreshing = refreshing || api.post('/auth/refresh');
        const refreshRes = await refreshing;
        refreshing = null;
        const nextToken = refreshRes.data?.data?.accessToken;
        try {
          if (nextToken) sessionStorage.setItem(TOKEN_KEY, nextToken);
        } catch {}
        return api(original);
      } catch {
        refreshing = null;
      }
    }
    return Promise.reject(error);
  }
);

export const fetchJson = async (url, params) => {
  const res = await api.get(url, { params });
  return res.data?.data;
};

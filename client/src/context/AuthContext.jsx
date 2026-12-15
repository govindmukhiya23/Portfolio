import { createContext, useContext, useEffect, useState } from 'react';
import { api, REFRESH_KEY, TOKEN_KEY } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = async () => {
    let hasStoredToken = false;
    try {
      hasStoredToken = Boolean(localStorage.getItem(TOKEN_KEY) || localStorage.getItem(REFRESH_KEY));
    } catch {}
    if (!hasStoredToken) {
      setAdmin(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setAdmin(res.data?.data || null);
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const token = res.data?.data?.accessToken;
    const refreshToken = res.data?.data?.refreshToken;
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
    } catch {}
    setAdmin(res.data?.data?.admin || null);
    return res.data;
  };

  const logout = async () => {
    let refreshToken = '';
    try {
      refreshToken = localStorage.getItem(REFRESH_KEY) || '';
    } catch {}
    try {
      await api.post('/auth/logout', refreshToken ? { refreshToken } : {});
    } finally {
      try {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_KEY);
      } catch {}
      setAdmin(null);
    }
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

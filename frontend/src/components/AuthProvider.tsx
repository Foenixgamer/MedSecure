import React, { useState, useEffect, useCallback, ReactNode } from 'react';
import api from '../hooks/api';
import { AuthContext, User } from '../hooks/useAuth';
import { STORAGE_KEY } from '../utils/constants';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Inicializar desde localStorage (solo user info, tokens via httpOnly cookies)
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed.user);
      } catch { /* ignore */ }
    }
    setLoading(false);
  }, []);

  const persistAuth = useCallback((data: { user: User }) => {
    setUser(data.user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: data.user }));
  }, []);

  const clearAuth = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post('/api/auth/login', { email, password });
    const data = res.data;

    if (data.mfaRequired) {
      return { mfaRequired: true, mfaToken: data.mfaToken };
    }

    persistAuth({ user: data.user });
    return { mfaRequired: false };
  }, [persistAuth]);

  const setupMFA = useCallback(async () => {
    const res = await api.post('/api/auth/mfa/setup');
    return res.data;
  }, []);

  const verifyMFA = useCallback(async (token: string) => {
    const res = await api.post('/api/auth/mfa/verify', { token });
    return res.data;
  }, []);

  const verifyPendingMFA = useCallback(async (mfaToken: string, token: string, trustDevice?: boolean) => {
    const res = await api.post('/api/auth/mfa/verify', { token, trustDevice }, {
      headers: { Authorization: `Bearer ${mfaToken}` },
    });
    const data = res.data;
    if (data.user) {
      persistAuth({ user: data.user });
    }
    return data;
  }, [persistAuth]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get('/api/auth/me');
      const freshUser = res.data.user;
      setUser(freshUser);
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.user = freshUser;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
    } catch {
      clearAuth();
    }
  }, [clearAuth]);

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout');
    } catch { /* ignore */ }
    clearAuth();
  }, [clearAuth]);

  // Interceptor para refresh automático (usa httpOnly cookies)
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          try {
            const res = await api.post('/api/auth/refresh');
            if (res.data.user) {
              persistAuth({ user: res.data.user });
            } else {
              // Si refresh responde solo con tokens (cookie-based), mantener user actual
            }
            return api(originalRequest);
          } catch {
            clearAuth();
          }
        }
        return Promise.reject(error);
      }
    );

    return () => api.interceptors.response.eject(interceptor);
  }, [clearAuth, persistAuth]);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken: null,
        isAuthenticated: !!user,
        login,
        refreshUser,
        setupMFA,
        verifyMFA,
        verifyPendingMFA,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

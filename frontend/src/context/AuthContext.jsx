import { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('eridesync_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('eridesync_token'));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem('eridesync_token', token);
    } else {
      localStorage.removeItem('eridesync_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('eridesync_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('eridesync_user');
    }
  }, [user]);

  const login = async (rollNumber, password) => {
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/login', {
        roll_number: rollNumber,
        password,
      });
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/register', payload);
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = (updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('eridesync_token');
    localStorage.removeItem('eridesync_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

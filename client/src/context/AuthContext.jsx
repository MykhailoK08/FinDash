import React, { createContext, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('pfd_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('pfd_token');
    if (!token) {
      setLoading(false);
      return;
    }
    authService
      .getProfile()
      .then((res) => {
        setUser(res.user);
        localStorage.setItem('pfd_user', JSON.stringify(res.user));
      })
      .catch(() => {
        localStorage.removeItem('pfd_token');
        localStorage.removeItem('pfd_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    localStorage.setItem('pfd_token', res.token);
    localStorage.setItem('pfd_user', JSON.stringify(res.user));
    setUser(res.user);
    return res;
  };

  const register = async (data) => {
    const res = await authService.register(data);
    localStorage.setItem('pfd_token', res.token);
    localStorage.setItem('pfd_user', JSON.stringify(res.user));
    setUser(res.user);
    return res;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // ignore network errors on logout
    }
    localStorage.removeItem('pfd_token');
    localStorage.removeItem('pfd_user');
    setUser(null);
  };

  const updateUser = (updated) => {
    setUser(updated);
    localStorage.setItem('pfd_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

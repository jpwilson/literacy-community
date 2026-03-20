import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !profile) {
      fetchProfile();
    }
  }, [token]);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/members/profiles/me/');
      setProfile(res.data);
      // Keep user data in sync with profile
      if (res.data.user) {
        const userData = res.data.user;
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
      }
    } catch {
      // Profile may not exist yet
    }
  };

  const login = async (username, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/token/', { username, password });
      const newToken = res.data.token;
      localStorage.setItem('token', newToken);
      setToken(newToken);

      // Fetch user info from profile
      const profileRes = await api.get('/members/profiles/me/', {
        headers: { Authorization: `Token ${newToken}` },
      });
      const userData = profileRes.data.user;
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      setProfile(profileRes.data);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.non_field_errors?.[0] || 'Login failed' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/members/register/', data);
      const newToken = res.data.token;
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setToken(newToken);
      setUser(res.data.user);
      await fetchProfile();
      return { success: true };
    } catch (err) {
      const errors = err.response?.data || {};
      const msg = Object.values(errors).flat().join(' ');
      return { success: false, error: msg || 'Registration failed' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, profile, loading, login, register, logout, fetchProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}

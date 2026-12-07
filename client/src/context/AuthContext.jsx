import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('eventsphere_token') || null);
  const [loading, setLoading] = useState(true);
  const skipNextFetchRef = useRef(false);

  useEffect(() => {
    const loadUser = async () => {
      if (skipNextFetchRef.current) {
        skipNextFetchRef.current = false;
        setLoading(false);
        return;
      }
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data);
        } catch (err) {
          console.error('[Auth Error]', err.message);
          if (!localStorage.getItem('eventsphere_token')) {
            setToken(null);
            setUser(null);
          }
        }
      }
      setLoading(false);
    };
    loadUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('eventsphere_token', res.data.token);
    skipNextFetchRef.current = true;
    setToken(res.data.token);
    setUser(res.data);
    return res.data;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    localStorage.setItem('eventsphere_token', res.data.token);
    skipNextFetchRef.current = true;
    setToken(res.data.token);
    setUser(res.data);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('eventsphere_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

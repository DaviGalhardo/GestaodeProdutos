import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const logout = useCallback(() => {
    localStorage.removeItem('stockcontrol_token');
    setUser(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  useEffect(() => {
    const onExpired = () => logout();
    window.addEventListener('stockcontrol:session-expired', onExpired);
    const token = localStorage.getItem('stockcontrol_token');
    if (!token) { setLoading(false); return () => window.removeEventListener('stockcontrol:session-expired', onExpired); }
    api.get('/auth/me').then(({ data }) => setUser(data.data)).catch(() => {
      localStorage.removeItem('stockcontrol_token');
    }).finally(() => setLoading(false));
    return () => window.removeEventListener('stockcontrol:session-expired', onExpired);
  }, [logout]);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem('stockcontrol_token', data.data.token);
    setUser(data.data.user);
  };
  const register = async (details) => {
    const { data } = await api.post('/auth/register', details);
    localStorage.setItem('stockcontrol_token', data.data.token);
    setUser(data.data.user);
  };
  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

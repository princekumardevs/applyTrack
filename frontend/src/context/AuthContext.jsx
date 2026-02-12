import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { setAccessToken, clearAccessToken } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // On app start, try to refresh the session using the HTTP-only cookie.
  // If the cookie is valid, we get back an access token + user data.
  useEffect(() => {
    bootstrapAuth();
  }, []);

  const bootstrapAuth = async () => {
    try {
      const res = await api.post('/auth/refresh');
      setAccessToken(res.data.token);
      setUser(res.data.user);
      setIsAuthenticated(true);
    } catch {
      // No valid refresh token — user is not logged in
      clearAccessToken();
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    setAccessToken(res.data.token);
    setUser(res.data.user);
    setIsAuthenticated(true);
    return res.data;
  };

  const login = async (formData) => {
    const res = await api.post('/auth/login', formData);
    setAccessToken(res.data.token);
    setUser(res.data.user);
    setIsAuthenticated(true);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Even if the server call fails, clear local state
    }
    clearAccessToken();
    setUser(null);
    setIsAuthenticated(false);
  };

  const loadUser = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
      setIsAuthenticated(true);
    } catch {
      clearAccessToken();
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      user, isAuthenticated, loading,
      register, login, logout, loadUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

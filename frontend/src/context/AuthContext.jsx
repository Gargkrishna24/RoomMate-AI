import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('/users/me');
          setUser(res.data);
          localStorage.setItem('me_cache', JSON.stringify(res.data));
        } catch (error) {
          console.error("Error fetching user:", error);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const login = async (email, password) => {
    const formData = new URLSearchParams();
    formData.append('username', email); // FastAPI OAuth2 uses 'username'
    formData.append('password', password);
    
    const res = await api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    localStorage.setItem('token', res.data.access_token);
    
    const userRes = await api.get('/users/me');
    setUser(userRes.data);
    localStorage.setItem('me_cache', JSON.stringify(userRes.data));
    return userRes.data;
  };

  const signup = async (payload) => {
    const { name, email, password, city, company, college } = payload;
    await api.post('/auth/signup', { name, email, password });
    await login(email, password);
    // Backend signup only stores name/email/password; save extra fields after login.
    const extra = {
      ...(city ? { city } : {}),
      ...(company ? { company } : {}),
      ...(college ? { college } : {}),
    };
    if (Object.keys(extra).length) {
      const res = await api.put('/users/me', extra);
      setUser(res.data);
      localStorage.setItem('me_cache', JSON.stringify(res.data));
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('me_cache');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, signup, logout, loading, token: localStorage.getItem('token') }}>
      {children}
    </AuthContext.Provider>
  );
};

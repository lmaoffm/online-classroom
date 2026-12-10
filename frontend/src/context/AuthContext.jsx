import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/index.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await authApi.getMe();
          setUser(res.data.data);
        } catch (error) {
          console.error('Xác thực token thất bại:', error);
          logout();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [token]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    const { token: newToken, data } = res.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(data);
    return data;
  };

  const register = async (name, email, password, role) => {
    const res = await authApi.register({ name, email, password, role });
    const { token: newToken, data } = res.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(data);
    return data;
  };

  // Đăng nhập/Đăng ký bằng Google: credential là ID token (JWT) do Google Identity Services trả về
  const loginWithGoogle = async (credential) => {
    const res = await authApi.googleAuth(credential);
    const { token: newToken, data } = res.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, loginWithGoogle, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

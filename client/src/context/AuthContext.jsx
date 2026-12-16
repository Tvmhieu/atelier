import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('atelier_token') || null);
  const [loading, setLoading] = useState(true);

  // Khởi tạo thông tin người dùng từ token hoặc API
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('atelier_token');
      if (storedToken) {
        if (storedToken.startsWith('mock_jwt_')) {
          const storedUser = localStorage.getItem('atelier_demo_user');
          if (storedUser) {
            try {
              setUser(JSON.parse(storedUser));
            } catch (e) {
              console.warn('Failed parsing stored demo user');
            }
          }
          setLoading(false);
          return;
        }

        try {
          const res = await api.get('/auth/me');
          if (res.success && res.user) {
            setUser(res.user);
          }
        } catch (err) {
          console.warn('Failed to fetch user with token:', err.message);
          const storedUser = localStorage.getItem('atelier_demo_user');
          if (storedUser) {
            try {
              setUser(JSON.parse(storedUser));
            } catch (e) {}
          } else {
            localStorage.removeItem('atelier_token');
            setToken(null);
            setUser(null);
          }
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.success && res.token) {
        localStorage.setItem('atelier_token', res.token);
        setToken(res.token);
        setUser(res.user);
        return res;
      }
    } catch (err) {
      console.warn('Backend login unavailable or DB unconfigured, activating demo access:', err.message);
      // Đăng nhập dự phòng chế độ demo
      let demoUser;
      if (email === 'admin@atelier.vn' || email?.includes('admin')) {
        demoUser = {
          _id: 'usr_admin',
          name: 'Giám Đốc Nghệ Thuật (Super Admin)',
          email: 'admin@atelier.vn',
          role: 'admin',
          phone: '0901 888 999'
        };
      } else if (email === 'staff@atelier.vn' || email?.includes('staff')) {
        demoUser = {
          _id: 'usr_staff',
          name: 'Trợ Lý Vận Hành Kho (Staff)',
          email: 'staff@atelier.vn',
          role: 'staff',
          phone: '0902 333 444'
        };
      } else {
        demoUser = {
          _id: 'usr_customer',
          name: 'Trần Khánh Linh (VIP Client)',
          email: email || 'linh.tran@gmail.com',
          role: 'customer',
          phone: '0912 345 678'
        };
      }

      const mockToken = `mock_jwt_${demoUser.role}_${Date.now()}`;
      localStorage.setItem('atelier_token', mockToken);
      localStorage.setItem('atelier_demo_user', JSON.stringify(demoUser));
      setToken(mockToken);
      setUser(demoUser);
      return { success: true, token: mockToken, user: demoUser };
    }
  };

  const register = async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      if (res.success && res.token) {
        localStorage.setItem('atelier_token', res.token);
        setToken(res.token);
        setUser(res.user);
        return res;
      }
    } catch (err) {
      console.warn('Backend register unavailable, creating demo user:', err.message);
      const demoUser = {
        _id: 'usr_' + Date.now(),
        name: userData.name || 'Thành Viên Atelier',
        email: userData.email,
        phone: userData.phone || '0912 345 678',
        role: 'customer'
      };
      const mockToken = `mock_jwt_customer_${Date.now()}`;
      localStorage.setItem('atelier_token', mockToken);
      localStorage.setItem('atelier_demo_user', JSON.stringify(demoUser));
      setToken(mockToken);
      setUser(demoUser);
      return { success: true, token: mockToken, user: demoUser };
    }
  };

  const logout = () => {
    localStorage.removeItem('atelier_token');
    localStorage.removeItem('atelier_demo_user');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.success) {
        setUser(res.user);
      }
    } catch (err) {
      console.warn('Refresh user failed:', err.message);
    }
  };

  const isAdmin = user && (user.role === 'admin' || user.role === 'staff');
  const isSuperAdmin = user && user.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
        isAdmin,
        isSuperAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // 从 localStorage 获取用户信息
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error('认证检查失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setError('');

      // 从 localStorage 获取所有注册的用户
      const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');

      // 查找匹配的用户
      const foundUser = registeredUsers.find(u => u.email === email && u.password === password);

      if (foundUser) {
        const userData = {
          id: foundUser.id,
          username: foundUser.username,
          email: foundUser.email,
          campus: foundUser.campus
        };

        setUser(userData);
        localStorage.setItem('currentUser', JSON.stringify(userData));
        localStorage.setItem('token', 'user_token_' + foundUser.id);

        return { status: 'success', user: userData };
      } else {
        // 检查是否是演示账户
        if (email === 'demo@campus.com' && password === 'demo123') {
          const demoUser = {
            id: 1,
            username: 'demo',
            email: 'demo@campus.com',
            campus: '主校区'
          };

          setUser(demoUser);
          localStorage.setItem('currentUser', JSON.stringify(demoUser));
          localStorage.setItem('token', 'demo_token');

          return { status: 'success', user: demoUser };
        } else {
          throw new Error('邮箱或密码错误');
        }
      }
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      setError('');

      // 获取已注册用户列表
      const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');

      // 检查邮箱是否已存在
      const existingUser = registeredUsers.find(u => u.email === userData.email);
      if (existingUser) {
        throw new Error('该邮箱已被注册');
      }

      // 创建新用户
      const newUser = {
        id: Date.now(), // 使用时间戳作为唯一ID
        username: userData.username,
        email: userData.email,
        password: userData.password, // 注意：实际项目中应该加密存储
        campus: userData.campus,
        createdAt: new Date().toISOString()
      };

      // 保存到注册用户列表
      registeredUsers.push(newUser);
      localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));

      // 自动登录
      const userInfo = {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        campus: newUser.campus
      };

      setUser(userInfo);
      localStorage.setItem('currentUser', JSON.stringify(userInfo));
      localStorage.setItem('token', 'user_token_' + newUser.id);

      return { status: 'success', user: userInfo };
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
  };

  const updateProfile = async (userData) => {
    try {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      return { status: 'success', user: updatedUser };
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
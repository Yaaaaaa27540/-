import api from './api';

const authService = {
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      // 如果后端 API 失败，使用本地认证
      throw new Error(error.response?.data?.message || '登录失败');
    }
  },

  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      // 如果后端 API 失败，使用本地注册
      throw new Error(error.response?.data?.message || '注册失败');
    }
  },

  getMe: async () => {
    // 从 localStorage 获取当前用户
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      return { data: { user: JSON.parse(currentUser) } };
    }
    throw new Error('用户未登录');
  },

  updateProfile: async (userData) => {
    // 模拟更新用户信息
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const updatedUser = { ...currentUser, ...userData };
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    return { data: { user: updatedUser } };
  }
};

export default authService;
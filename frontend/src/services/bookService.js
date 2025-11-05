import api from './api';

const bookService = {
  getAllBooks: async (params = {}) => {
    const response = await api.get('/books', { params });
    return response.data;
  },

  getBook: async (id) => {
    const response = await api.get(`/books/${id}`);
    return response.data;
  },

  createBook: async (bookData) => {
    const response = await api.post('/books', bookData);
    return response.data;
  },

  updateBook: async (id, bookData) => {
    const response = await api.patch(`/books/${id}`, bookData);
    return response.data;
  },

  deleteBook: async (id) => {
    const response = await api.delete(`/books/${id}`);
    return response.data;
  },

  getUserBooks: async () => {
    const response = await api.get('/books/user/my-books');
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/books/stats');
    return response.data;
  }
};

export default bookService;
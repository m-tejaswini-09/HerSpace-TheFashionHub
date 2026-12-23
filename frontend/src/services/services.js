import { api, setToken } from './api';

export const authService = {
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    if (data.token) setToken(data.token);
    return data;
  },
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    if (data.token) setToken(data.token);
    return data;
  },
  async logout() {
    await api.post('/auth/logout');
    setToken(null);
  },
};

export const productService = {
  list: (params) => api.get('/products', { params }).then((r) => r.data),
  getById: (id) => api.get(`/products/${id}`).then((r) => r.data),
  search: (q) => api.get('/products/search', { params: { q } }).then((r) => r.data),
  byCategory: (categoryId) => api.get(`/products/category/${categoryId}`).then((r) => r.data),
};

export const cartService = {
  get: () => api.get('/cart').then((r) => r.data),
  addItem: (body) => api.post('/cart/items', body).then((r) => r.data),
  updateItem: (id, body) => api.put(`/cart/items/${id}`, body).then((r) => r.data),
  removeItem: (id) => api.delete(`/cart/items/${id}`).then((r) => r.data),
};

export const orderService = {
  place: (body) => api.post('/orders', body).then((r) => r.data),
  list: () => api.get('/orders').then((r) => r.data),
  getById: (id) => api.get(`/orders/${id}`).then((r) => r.data),
};

export const membershipService = {
  overview: () => api.get('/membership').then((r) => r.data),
  progress: () => api.get('/membership/progress').then((r) => r.data),
  rewards: () => api.get('/membership/rewards').then((r) => r.data),
};

export const chatbotService = {
  sendMessage: (message) => api.post('/chatbot/message', { message }).then((r) => r.data),
  history: () => api.get('/chatbot/history').then((r) => r.data),
  clear: () => api.delete('/chatbot/history').then((r) => r.data),
};

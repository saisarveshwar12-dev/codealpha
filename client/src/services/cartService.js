import api from './api';

export const cartService = {
  getCart: async () => {
    const { data } = await api.get('/cart');
    return data;
  },
  addToCart: async (productId, quantity = 1) => {
    const { data } = await api.post('/cart', { productId, quantity });
    return data;
  },
  updateCartItem: async (productId, quantity) => {
    const { data } = await api.put(`/cart/${productId}`, { quantity });
    return data;
  },
  removeFromCart: async (productId) => {
    const { data } = await api.delete(`/cart/${productId}`);
    return data;
  },
};

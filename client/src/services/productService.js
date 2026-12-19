import api from './api';

export const productService = {
  getFeatured: async (limit = 8) => {
    const { data } = await api.get('/products/featured', { params: { limit } });
    return data;
  },
  getProducts: async (params = {}) => {
    const { data } = await api.get('/products', { params });
    return data;
  },
  getProductById: async (id) => {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },
};

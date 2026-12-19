import api from './api';

export const orderService = {
  createOrder: async (payload) => {
    const { data } = await api.post('/orders', payload);
    return data;
  },
  getMyOrders: async () => {
    const { data } = await api.get('/orders/my-orders');
    return data;
  },
  getOrderById: async (id) => {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  },
  cancelOrder: async (id) => {
    const { data } = await api.put(`/orders/${id}/cancel`);
    return data;
  },
};

import { apiFetch } from './apiClient';

class OrderService {
  static async placeOrder(payload) {
    return apiFetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  static async getOrder(id) {
    return apiFetch(`/api/orders/${id}`);
  }
}

export default OrderService;

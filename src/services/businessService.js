import { apiFetch } from './apiClient';

class BusinessService {
  static async getOrders(status) {
    return apiFetch(`/api/business/orders${status ? `?status=${status}` : ''}`);
  }

  static async updateOrderStatus(id, status, note) {
    return apiFetch(`/api/business/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, note }),
    });
  }

  static async getProducts() {
    return apiFetch('/api/business/products');
  }

  static async createProduct(product) {
    return apiFetch('/api/business/products', { method: 'POST', body: JSON.stringify(product) });
  }

  static async updateProduct(id, product) {
    return apiFetch(`/api/business/products/${id}`, { method: 'PUT', body: JSON.stringify(product) });
  }

  static async deleteProduct(id) {
    return apiFetch(`/api/business/products/${id}`, { method: 'DELETE' });
  }

  static async adjustStock(id, add, quantity, note) {
    return apiFetch(`/api/business/products/${id}/stock`, {
      method: 'POST',
      body: JSON.stringify({ add, quantity, note }),
    });
  }

  static async getStockMovements(id) {
    return apiFetch(`/api/business/products/${id}/stock-movements`);
  }

  static async getDiscounts(productId) {
    return apiFetch(`/api/business/products/${productId}/discounts`);
  }

  static async createDiscount(productId, { percent, startsAt, endsAt }) {
    return apiFetch(`/api/business/products/${productId}/discounts`, {
      method: 'POST',
      body: JSON.stringify({ percent, startsAt, endsAt }),
    });
  }

  static async cancelDiscount(productId, discountId) {
    return apiFetch(`/api/business/products/${productId}/discounts/${discountId}`, { method: 'DELETE' });
  }

  static async getReturns() {
    return apiFetch('/api/business/returns');
  }

  static async updateReturnStatus(id, status, note) {
    return apiFetch(`/api/business/returns/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, note }),
    });
  }
}

export default BusinessService;

import { apiFetch } from './apiClient';

class CustomerService {
  static async getProfile() {
    return apiFetch('/api/customers/me');
  }

  static async updateProfile({ fullName, phone }) {
    return apiFetch('/api/customers/me', {
      method: 'PUT',
      body: JSON.stringify({ fullName, phone }),
    });
  }

  static async getAddresses() {
    return apiFetch('/api/customers/me/addresses');
  }

  static async createAddress(address) {
    return apiFetch('/api/customers/me/addresses', {
      method: 'POST',
      body: JSON.stringify(address),
    });
  }

  static async updateAddress(id, address) {
    return apiFetch(`/api/customers/me/addresses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(address),
    });
  }

  static async deleteAddress(id) {
    return apiFetch(`/api/customers/me/addresses/${id}`, {
      method: 'DELETE',
    });
  }

  static async getOrders() {
    return apiFetch('/api/customers/me/orders');
  }

  static async getOrder(id) {
    return apiFetch(`/api/customers/me/orders/${id}`);
  }
}

export default CustomerService;

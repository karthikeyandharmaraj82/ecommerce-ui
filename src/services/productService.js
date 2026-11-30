import { apiFetch } from './apiClient';

class ProductService {
  static async getProducts({ categoryId, query } = {}) {
    const params = new URLSearchParams();
    if (categoryId) params.set('categoryId', categoryId);
    if (query) params.set('query', query);
    const queryString = params.toString();
    return apiFetch(`/api/products${queryString ? `?${queryString}` : ''}`);
  }

  static async getProduct(id) {
    return apiFetch(`/api/products/${id}`);
  }
}

export default ProductService;

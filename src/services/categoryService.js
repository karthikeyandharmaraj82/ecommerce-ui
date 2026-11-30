import { apiFetch } from './apiClient';

class CategoryService {
  static async getCategories() {
    return apiFetch('/api/categories');
  }
}

export default CategoryService;

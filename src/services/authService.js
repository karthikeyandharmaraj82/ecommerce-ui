import { apiFetch } from './apiClient';

class AuthService {
  static async register({ fullName, email, password, phone }) {
    return apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password, phone }),
    });
  }

  static async login({ email, password }) {
    return apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }
}

export default AuthService;

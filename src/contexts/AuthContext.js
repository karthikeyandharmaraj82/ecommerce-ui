import { createContext, useContext, useEffect, useState } from 'react';
import AuthService from '../services/authService';
import { getToken, registerUnauthorizedHandler, setToken } from '../services/apiClient';

const AuthContext = createContext(null);
const CUSTOMER_KEY = 'ecommerce.customer';

function readStoredCustomer() {
  try {
    const raw = localStorage.getItem(CUSTOMER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(readStoredCustomer);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setToken(null);
      localStorage.removeItem(CUSTOMER_KEY);
      setCustomer(null);
    });
  }, []);

  function persistSession(authResponse) {
    setToken(authResponse.token);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(authResponse.customer));
    setCustomer(authResponse.customer);
  }

  async function register(details) {
    const response = await AuthService.register(details);
    persistSession(response);
    return response.customer;
  }

  async function login(credentials) {
    const response = await AuthService.login(credentials);
    persistSession(response);
    return response.customer;
  }

  function logout() {
    setToken(null);
    localStorage.removeItem(CUSTOMER_KEY);
    setCustomer(null);
  }

  function updateCustomer(updated) {
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(updated));
    setCustomer(updated);
  }

  const value = {
    customer,
    isAuthenticated: Boolean(customer && getToken()),
    isBusiness: customer?.role === 'BUSINESS',
    register,
    login,
    logout,
    updateCustomer,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}

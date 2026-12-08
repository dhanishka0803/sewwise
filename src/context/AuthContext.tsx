import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, Business, AuthResponse } from '../types';
import api from '../services/api';

interface AuthContextType {
  user: User | null;
  business: Business | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  registerOwner: (data: OwnerRegistrationData) => Promise<void>;
  registerStaff: (data: StaffRegistrationData) => Promise<void>;
  registerCustomer: (data: CustomerRegistrationData) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
}

interface OwnerRegistrationData {
  name: string;
  email: string;
  phone: string;
  password: string;
  businessName: string;
  address: string;
  city: string;
  logo?: string;
}

interface StaffRegistrationData {
  name: string;
  email: string;
  phone: string;
  password: string;
  invitationCode: string;
}

interface CustomerRegistrationData {
  name: string;
  email?: string;
  phone: string;
  password: string;
  invitationCode?: string;
  shopCode?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('sw_token'));
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    setBusiness(null);
    setToken(null);
    localStorage.removeItem('sw_token');
    delete api.defaults.headers.common['Authorization'];
  }, []);

  const loadUser = useCallback(async (storedToken: string) => {
    try {
      api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      const response = await api.get('/auth/me');
      if (response.data.success) {
        setUser(response.data.data.user);
        setBusiness(response.data.data.business || null);
      } else {
        logout();
      }
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (token) {
      loadUser(token);
    } else {
      setIsLoading(false);
    }
  }, [token, loadUser]);

  const acceptAuthResponse = (data: AuthResponse) => {
    const { user: authenticatedUser, token: newToken, business: biz } = data;
    setUser(authenticatedUser);
    setBusiness(biz || null);
    setToken(newToken);
    localStorage.setItem('sw_token', newToken);
    api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  };

  const login = async (identifier: string, password: string) => {
    const response = await api.post<{ success: boolean; data: AuthResponse }>('/auth/login', {
      identifier,
      password,
    });

    if (response.data.success && response.data.data) {
      acceptAuthResponse(response.data.data);
    }
  };

  const registerOwner = async (data: OwnerRegistrationData) => {
    const response = await api.post<{ success: boolean; data: AuthResponse }>('/auth/register', data);
    if (response.data.success && response.data.data) acceptAuthResponse(response.data.data);
  };

  const registerStaff = async (data: StaffRegistrationData) => {
    const response = await api.post<{ success: boolean; data: AuthResponse }>('/auth/register/staff', data);
    if (response.data.success && response.data.data) acceptAuthResponse(response.data.data);
  };

  const registerCustomer = async (data: CustomerRegistrationData) => {
    const response = await api.post<{ success: boolean; data: AuthResponse }>('/auth/register/customer', data);
    if (response.data.success && response.data.data) {
      acceptAuthResponse(response.data.data);
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        business,
        token,
        isLoading,
        isAuthenticated: !!user && !!token,
        login,
        registerOwner,
        registerStaff,
        registerCustomer,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

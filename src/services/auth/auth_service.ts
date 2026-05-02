import type { AuthResponse, LoginCredentials, User } from '@/models/AuthModels';
import api from '../apiClients';

export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  const response = await api.post('/auth/login', credentials);
  localStorage.setItem('optra_token', response.data.token);
  return response.data;
};

export const register = async (userData: FormData): Promise<AuthResponse> => {
  const response = await api.post('/auth/register', userData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  localStorage.setItem('optra_token', response.data.token);
  return response.data;
};

export const logout = (): void => {
  localStorage.removeItem('optra_token');
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get('/auth/me');
  return response.data;
};

export const updateProfile = async (userData: FormData): Promise<User> => {
  const response = await api.put('/auth/profile', userData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

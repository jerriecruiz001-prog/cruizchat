import api from './axios';
import { AuthResponse, LoginInput, RegisterInput, User } from '../types';

export const authApi = {
  register: (data: RegisterInput) =>
    api.post<AuthResponse>('/auth/register', data).then((r) => r.data),

  login: (data: LoginInput) =>
    api.post<AuthResponse>('/auth/login', data).then((r) => r.data),

  me: () =>
    api.get<{ user: User }>('/auth/me').then((r) => r.data.user),
};

import api from './axios';
import { User } from '../types';

export const userApi = {
  list: () =>
    api.get<{ users: User[] }>('/users').then((r) => r.data.users),

  search: (q: string) =>
    api.get<{ users: User[] }>('/users/search', { params: { q } }).then((r) => r.data.users),
};

import api from './axios';
import { MessagesResponse } from '../types';

export const messageApi = {
  list: (conversationId: string, page = 1, limit = 50) =>
    api
      .get<MessagesResponse>(`/messages/${conversationId}`, {
        params: { page, limit },
      })
      .then((r) => r.data),
};

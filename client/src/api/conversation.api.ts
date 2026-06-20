import api from './axios';
import { Conversation } from '../types';

export const conversationApi = {
  create: (participantId: string) =>
    api
      .post<{ conversation: Conversation }>('/conversations', { participantId })
      .then((r) => r.data.conversation),

  list: () =>
    api
      .get<{ conversations: Conversation[] }>('/conversations')
      .then((r) => r.data.conversations),
};

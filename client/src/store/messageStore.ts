import { create } from 'zustand';
import { Message } from '../types';

interface MessageState {
  // conversationId → messages[]
  messages: Record<string, Message[]>;
  loadingConvId: string | null;

  setMessages: (conversationId: string, messages: Message[]) => void;
  appendMessage: (conversationId: string, message: Message) => void;
  setLoading: (conversationId: string | null) => void;
  getMessages: (conversationId: string) => Message[];
  clearMessages: (conversationId: string) => void;
}

export const useMessageStore = create<MessageState>((set, get) => ({
  messages: {},
  loadingConvId: null,

  setMessages: (conversationId, messages) =>
    set((state) => ({
      messages: { ...state.messages, [conversationId]: messages },
    })),

  appendMessage: (conversationId, message) =>
    set((state) => {
      const existing = state.messages[conversationId] ?? [];
      // Deduplicate by _id
      const alreadyExists = existing.some((m) => m._id === message._id);
      if (alreadyExists) return state;
      return {
        messages: {
          ...state.messages,
          [conversationId]: [...existing, message],
        },
      };
    }),

  setLoading: (conversationId) => set({ loadingConvId: conversationId }),

  getMessages: (conversationId) => get().messages[conversationId] ?? [],

  clearMessages: (conversationId) =>
    set((state) => {
      const next = { ...state.messages };
      delete next[conversationId];
      return { messages: next };
    }),
}));

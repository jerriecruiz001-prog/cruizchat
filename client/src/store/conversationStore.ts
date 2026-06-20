import { create } from 'zustand';
import { Conversation, Message } from '../types';

interface ConversationState {
  conversations: Conversation[];
  activeConversationId: string | null;
  setConversations: (convs: Conversation[]) => void;
  addConversation: (conv: Conversation) => void;
  setActiveConversation: (id: string | null) => void;
  updateLastMessage: (conversationId: string, message: Message) => void;
  getActiveConversation: () => Conversation | null;
}

export const useConversationStore = create<ConversationState>((set, get) => ({
  conversations: [],
  activeConversationId: null,

  setConversations: (conversations) => set({ conversations }),

  addConversation: (conv) =>
    set((state) => {
      const exists = state.conversations.find((c) => c._id === conv._id);
      if (exists) return state;
      return { conversations: [conv, ...state.conversations] };
    }),

  setActiveConversation: (id) => set({ activeConversationId: id }),

  updateLastMessage: (conversationId, message) =>
    set((state) => ({
      conversations: state.conversations
        .map((c) =>
          c._id === conversationId
            ? { ...c, lastMessage: message, updatedAt: message.createdAt }
            : c
        )
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        ),
    })),

  getActiveConversation: () => {
    const { conversations, activeConversationId } = get();
    return conversations.find((c) => c._id === activeConversationId) ?? null;
  },
}));

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useConversationStore } from '../store/conversationStore';
import { useMessageStore } from '../store/messageStore';
import { Message, TypingPayload } from '../types';

interface SocketContextValue {
  socket: Socket | null;
  isConnected: boolean;
  onlineUsers: Set<string>;
  typingUsers: Record<string, string[]>; // conversationId → userId[]
  sendMessage: (conversationId: string, content: string) => void;
  startTyping: (conversationId: string) => void;
  stopTyping: (conversationId: string) => void;
}

const SocketContext = createContext<SocketContextValue>({
  socket: null,
  isConnected: false,
  onlineUsers: new Set(),
  typingUsers: {},
  sendMessage: () => {},
  startTyping: () => {},
  stopTyping: () => {},
});

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { token, isAuthenticated, updateUser } = useAuthStore();
  const { updateLastMessage } = useConversationStore();
  const { appendMessage } = useMessageStore();

  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [typingUsers, setTypingUsers] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const socket = io('/', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    // ── Presence ─────────────────────────────────────────────────────────────

    socket.on('user:online', ({ userId }) => {
      setOnlineUsers((prev) => new Set([...prev, userId]));
    });

    socket.on('user:offline', ({ userId }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    });

    // ── Messages ──────────────────────────────────────────────────────────────

    socket.on('message:received', (msg) => {
      const message: Message = {
        _id: msg._id,
        conversationId: msg.conversationId,
        senderId: msg.senderId,
        content: msg.content,
        read: msg.read,
        createdAt: typeof msg.createdAt === 'string'
          ? msg.createdAt
          : new Date(msg.createdAt).toISOString(),
      };
      appendMessage(msg.conversationId, message);
      updateLastMessage(msg.conversationId, message);
    });

    // ── Typing ────────────────────────────────────────────────────────────────

    socket.on('typing:started', ({ conversationId, userId }: TypingPayload) => {
      setTypingUsers((prev) => ({
        ...prev,
        [conversationId]: [...new Set([...(prev[conversationId] ?? []), userId])],
      }));
    });

    socket.on('typing:stopped', ({ conversationId, userId }: TypingPayload) => {
      setTypingUsers((prev) => ({
        ...prev,
        [conversationId]: (prev[conversationId] ?? []).filter((id) => id !== userId),
      }));
    });

    // ── Errors ────────────────────────────────────────────────────────────────

    socket.on('error', ({ message }) => {
      console.error('[Socket error]', message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, token]);

  // Keep online users in sync with user store
  useEffect(() => {
    const { user } = useAuthStore.getState();
    if (!user) return;
    updateUser({ isOnline: isConnected });
  }, [isConnected, updateUser]);

  const sendMessage = (conversationId: string, content: string) => {
    socketRef.current?.emit('message:send', { conversationId, content });
  };

  const startTyping = (conversationId: string) => {
    socketRef.current?.emit('typing:start', { conversationId });
  };

  const stopTyping = (conversationId: string) => {
    socketRef.current?.emit('typing:stop', { conversationId });
  };

  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        isConnected,
        onlineUsers,
        typingUsers,
        sendMessage,
        startTyping,
        stopTyping,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);

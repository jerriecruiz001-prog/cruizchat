import React, { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useConversationStore } from '../../store/conversationStore';
import { useMessageStore } from '../../store/messageStore';
import { useSocket } from '../../context/SocketContext';
import { messageApi } from '../../api/message.api';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { TypingIndicator } from './TypingIndicator';
import { Avatar } from '../ui/Avatar';
import { Spinner } from '../ui/Spinner';
import { formatLastSeen } from '../../utils/formatDate';

export const ChatWindow: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const { activeConversationId, getActiveConversation } = useConversationStore();
  const { setMessages, getMessages, loadingConvId, setLoading } = useMessageStore();
  const { onlineUsers, typingUsers } = useSocket();

  const bottomRef   = useRef<HTMLDivElement>(null);
  const conversation = getActiveConversation();

  const other = conversation?.participants.find((p) => p._id !== user?._id);
  const messages = activeConversationId ? getMessages(activeConversationId) : [];
  const isLoading = loadingConvId === activeConversationId;
  const typingInConv = activeConversationId
    ? (typingUsers[activeConversationId] ?? [])
    : [];
  const otherIsTyping = other ? typingInConv.includes(other._id) : false;
  const isOtherOnline = other ? (onlineUsers.has(other._id) || other.isOnline) : false;

  const loadMessages = useCallback(async (convId: string) => {
    setLoading(convId);
    try {
      const { messages: fetched } = await messageApi.list(convId);
      setMessages(convId, fetched);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoading(null);
    }
  }, [setMessages, setLoading]);

  // Load messages whenever active conversation changes
  useEffect(() => {
    if (!activeConversationId) return;
    // Only load if not already cached
    const cached = getMessages(activeConversationId);
    if (cached.length === 0) {
      loadMessages(activeConversationId);
    }
  }, [activeConversationId, getMessages, loadMessages]);

  // Auto-scroll to bottom on new messages or typing change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, otherIsTyping]);

  // ── Empty / no conversation selected ─────────────────────────────────────

  if (!activeConversationId || !conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-surface-50 text-center px-8">
        <div className="w-16 h-16 rounded-2xl bg-brand-50 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-brand-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-ink-700 mb-1">Your messages</h2>
        <p className="text-sm text-ink-400">Select a conversation to start chatting</p>
      </div>
    );
  }

  // ── Chat view ─────────────────────────────────────────────────────────────

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white">
      {/* Header */}
      {other && (
        <div className="flex items-center gap-3 px-4 py-3 border-b border-surface-200 bg-white shrink-0">
          <Avatar
            name={other.name}
            src={other.avatar}
            size="md"
            isOnline={isOtherOnline}
            showStatus
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-ink-900 truncate">{other.name}</p>
            <p className="text-xs text-ink-400">
              {isOtherOnline
                ? 'Online'
                : `Last seen ${formatLastSeen(other.lastSeen)}`}
            </p>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-2">
        {isLoading ? (
          <div className="flex justify-center items-center h-full">
            <Spinner />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <div className="w-12 h-12 rounded-full bg-brand-50 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-brand-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
              </svg>
            </div>
            <p className="text-sm text-ink-500 font-medium">No messages yet</p>
            <p className="text-xs text-ink-400 mt-1">Be the first to say hello 👋</p>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <MessageBubble
                key={msg._id}
                message={msg}
                isOwn={msg.senderId === user?._id}
                prevMessage={messages[idx - 1]}
              />
            ))}
            {otherIsTyping && <TypingIndicator />}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <MessageInput conversationId={activeConversationId} />
    </div>
  );
};

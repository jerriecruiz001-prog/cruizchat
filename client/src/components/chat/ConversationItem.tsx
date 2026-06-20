import React from 'react';
import { Conversation, User } from '../../types';
import { Avatar } from '../ui/Avatar';
import { formatConversationTime } from '../../utils/formatDate';
import { useSocket } from '../../context/SocketContext';

interface ConversationItemProps {
  conversation: Conversation;
  currentUser: User;
  isActive: boolean;
  onClick: () => void;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  currentUser,
  isActive,
  onClick,
}) => {
  const { onlineUsers } = useSocket();

  const other = conversation.participants.find(
    (p) => p._id !== currentUser._id
  );

  if (!other) return null;

  const isOnline = onlineUsers.has(other._id) || other.isOnline;
  const lastMsg = conversation.lastMessage;

  return (
    <button
      onClick={onClick}
      className={[
        'w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-150',
        'text-left no-select group',
        isActive
          ? 'bg-brand-50 border border-brand-100'
          : 'hover:bg-surface-100 border border-transparent',
      ].join(' ')}
    >
      <Avatar
        name={other.name}
        src={other.avatar}
        size="md"
        isOnline={isOnline}
        showStatus
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-sm font-semibold truncate ${
              isActive ? 'text-brand-700' : 'text-ink-900'
            }`}
          >
            {other.name}
          </span>
          {lastMsg && (
            <span className="text-[11px] text-ink-400 shrink-0">
              {formatConversationTime(lastMsg.createdAt)}
            </span>
          )}
        </div>

        <p className="text-xs text-ink-500 truncate mt-0.5">
          {lastMsg
            ? lastMsg.senderId === currentUser._id
              ? `You: ${lastMsg.content}`
              : lastMsg.content
            : 'Start a conversation'}
        </p>
      </div>
    </button>
  );
};

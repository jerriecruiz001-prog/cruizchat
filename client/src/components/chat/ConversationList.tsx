import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useConversationStore } from '../../store/conversationStore';
import { conversationApi } from '../../api/conversation.api';
import { ConversationItem } from './ConversationItem';
import { Spinner } from '../ui/Spinner';

interface ConversationListProps {
  onNewChat: () => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({ onNewChat }) => {
  const user = useAuthStore((s) => s.user);
  const { conversations, activeConversationId, setConversations, setActiveConversation } =
    useConversationStore();

  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('');

  useEffect(() => {
    conversationApi
      .list()
      .then(setConversations)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [setConversations]);

  const filtered = conversations.filter((c) => {
    if (!filter.trim()) return true;
    const other = c.participants.find((p) => p._id !== user?._id);
    return other?.name.toLowerCase().includes(filter.toLowerCase());
  });

  if (!user) return null;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-ink-900">Messages</h1>
          <button
            onClick={onNewChat}
            aria-label="New conversation"
            className="w-8 h-8 flex items-center justify-center rounded-full
              bg-brand-500 text-white hover:bg-brand-600 active:scale-95
              transition-all duration-150 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </button>
        </div>

        {/* Filter input */}
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400"
            fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z" />
          </svg>
          <input
            type="text"
            placeholder="Search conversations…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-xl border border-surface-300 bg-surface-50
              text-sm text-ink-900 placeholder:text-ink-300
              focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
              transition-all duration-150"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <Spinner />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center px-6">
            <div className="w-12 h-12 rounded-full bg-surface-100 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-ink-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-ink-500">
              {filter ? 'No conversations found' : 'No conversations yet'}
            </p>
            {!filter && (
              <p className="text-xs text-ink-400 mt-1">
                Tap <span className="font-semibold text-brand-500">+</span> to start chatting
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {filtered.map((conv) => (
              <ConversationItem
                key={conv._id}
                conversation={conv}
                currentUser={user}
                isActive={conv._id === activeConversationId}
                onClick={() => setActiveConversation(conv._id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

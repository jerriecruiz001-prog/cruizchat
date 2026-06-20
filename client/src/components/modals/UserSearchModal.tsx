import React, { useState, useEffect, useRef, useCallback } from 'react';
import { userApi } from '../../api/user.api';
import { conversationApi } from '../../api/conversation.api';
import { useConversationStore } from '../../store/conversationStore';
import { User } from '../../types';
import { Avatar } from '../ui/Avatar';
import { Spinner } from '../ui/Spinner';
import { useSocket } from '../../context/SocketContext';

interface UserSearchModalProps {
  onClose: () => void;
}

export const UserSearchModal: React.FC<UserSearchModalProps> = ({ onClose }) => {
  const { addConversation, setActiveConversation } = useConversationStore();
  const { onlineUsers } = useSocket();

  const [query, setQuery]         = useState('');
  const [users, setUsers]         = useState<User[]>([]);
  const [loading, setLoading]     = useState(false);
  const [starting, setStarting]   = useState<string | null>(null);
  const [error, setError]         = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Autofocus
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Dismiss on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) { setUsers([]); return; }
    setLoading(true);
    setError('');
    try {
      const results = await userApi.search(q);
      setUsers(results);
    } catch {
      setError('Search failed. Try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 350);
  };

  const handleStartChat = async (userId: string) => {
    setStarting(userId);
    try {
      const conv = await conversationApi.create(userId);
      addConversation(conv);
      setActiveConversation(conv._id);
      onClose();
    } catch {
      setError('Could not start conversation.');
    } finally {
      setStarting(null);
    }
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4
        bg-ink-900/40 backdrop-blur-sm animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Panel */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-panel-lg overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-200">
          <h2 className="text-base font-semibold text-ink-900">New conversation</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full
              text-ink-500 hover:bg-surface-100 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="px-4 pt-4 pb-2">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400"
              fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z" />
            </svg>
            <input
              ref={inputRef}
              type="text"
              placeholder="Search by name or email…"
              value={query}
              onChange={handleChange}
              className="w-full h-10 pl-9 pr-4 rounded-xl border border-surface-300 bg-surface-50
                text-sm text-ink-900 placeholder:text-ink-300
                focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
                transition-all duration-150"
            />
          </div>
        </div>

        {/* Results */}
        <div className="min-h-[120px] max-h-72 overflow-y-auto px-2 pb-3">
          {loading && (
            <div className="flex justify-center py-8">
              <Spinner size="sm" />
            </div>
          )}

          {error && (
            <p className="text-xs text-red-500 text-center py-4">{error}</p>
          )}

          {!loading && !error && query && users.length === 0 && (
            <div className="flex flex-col items-center py-8 text-center">
              <p className="text-sm text-ink-500">No users found for "{query}"</p>
            </div>
          )}

          {!loading && !query && (
            <p className="text-xs text-ink-400 text-center py-6">
              Type to search for people
            </p>
          )}

          {!loading && users.length > 0 && (
            <ul className="mt-1 flex flex-col gap-0.5">
              {users.map((u) => {
                const isOnline = onlineUsers.has(u._id) || u.isOnline;
                return (
                  <li key={u._id}>
                    <button
                      onClick={() => handleStartChat(u._id)}
                      disabled={starting === u._id}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                        hover:bg-surface-50 transition-colors text-left"
                    >
                      <Avatar name={u.name} src={u.avatar} size="sm" isOnline={isOnline} showStatus />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-ink-900 truncate">{u.name}</p>
                        <p className="text-xs text-ink-400 truncate">{u.email}</p>
                      </div>
                      {starting === u._id ? (
                        <Spinner size="sm" />
                      ) : (
                        <span className="text-xs text-brand-500 font-medium shrink-0">Chat</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

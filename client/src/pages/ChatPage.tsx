import React, { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useConversationStore } from '../store/conversationStore';
import { ConversationList } from '../components/chat/ConversationList';
import { ChatWindow } from '../components/chat/ChatWindow';
import { UserSearchModal } from '../components/modals/UserSearchModal';
import { Avatar } from '../components/ui/Avatar';
import { useNavigate } from 'react-router-dom';

const ChatPage: React.FC = () => {
  const { user, logout } = useAuthStore();
  const { activeConversationId, setActiveConversation } = useConversationStore();
  const navigate = useNavigate();

  const [showSearch, setShowSearch] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // On mobile: show sidebar when no conversation active
  const mobileShowSidebar = !activeConversationId || showSidebar;

  return (
    <div className="flex h-screen bg-surface-50 overflow-hidden">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside
        className={[
          'flex flex-col bg-white border-r border-surface-200',
          'w-full sm:w-80 lg:w-96 shrink-0',
          // Mobile: conditionally show/hide
          mobileShowSidebar ? 'flex' : 'hidden sm:flex',
        ].join(' ')}
      >
        {/* User profile bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-surface-100 shrink-0">
          {user && (
            <Avatar name={user.name} src={user.avatar} size="sm" isOnline showStatus />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-ink-900 truncate">{user?.name}</p>
            <p className="text-xs text-online font-medium">Online</p>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            className="w-8 h-8 flex items-center justify-center rounded-full
              text-ink-400 hover:bg-surface-100 hover:text-ink-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
          </button>
        </div>

        {/* Conversation list */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <ConversationList
            onNewChat={() => setShowSearch(true)}
          />
        </div>
      </aside>

      {/* ── Main chat area ──────────────────────────────────────────────── */}
      <main
        className={[
          'flex-1 flex flex-col min-w-0',
          !mobileShowSidebar ? 'flex' : 'hidden sm:flex',
        ].join(' ')}
      >
        {/* Mobile: back button when in a conversation */}
        {activeConversationId && (
          <div className="sm:hidden flex items-center px-3 py-2 border-b border-surface-200 bg-white shrink-0">
            <button
              onClick={() => {
                setActiveConversation(null);
                setShowSidebar(true);
              }}
              className="flex items-center gap-1.5 text-brand-500 text-sm font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
              Back
            </button>
          </div>
        )}

        <ChatWindow />
      </main>

      {/* ── User search modal ───────────────────────────────────────────── */}
      {showSearch && (
        <UserSearchModal onClose={() => setShowSearch(false)} />
      )}
    </div>
  );
};

export default ChatPage;

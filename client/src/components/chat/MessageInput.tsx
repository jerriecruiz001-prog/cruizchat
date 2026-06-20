import React, { useState, useRef, useCallback } from 'react';
import { useSocket } from '../../context/SocketContext';

interface MessageInputProps {
  conversationId: string;
  disabled?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  conversationId,
  disabled = false,
}) => {
  const { sendMessage, startTyping, stopTyping } = useSocket();
  const [value, setValue] = useState('');
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef(false);

  const handleTyping = useCallback(() => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      startTyping(conversationId);
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      stopTyping(conversationId);
    }, 2000);
  }, [conversationId, startTyping, stopTyping]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    if (e.target.value.trim()) handleTyping();
  };

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;

    sendMessage(conversationId, trimmed);
    setValue('');

    // Stop typing indicator immediately on send
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (isTypingRef.current) {
      isTypingRef.current = false;
      stopTyping(conversationId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = value.trim().length > 0 && !disabled;

  return (
    <div className="flex items-end gap-2 p-3 bg-white border-t border-surface-200">
      <div className="flex-1 relative">
        <textarea
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message…"
          disabled={disabled}
          rows={1}
          className={[
            'w-full resize-none rounded-2xl border border-surface-300 bg-surface-50',
            'px-4 py-2.5 text-sm text-ink-900 placeholder:text-ink-300',
            'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500',
            'transition-all duration-150 max-h-32 leading-relaxed',
            'disabled:opacity-50 disabled:cursor-not-allowed',
          ].join(' ')}
          style={{ overflowY: value.split('\n').length > 3 ? 'auto' : 'hidden' }}
          onInput={(e) => {
            const el = e.target as HTMLTextAreaElement;
            el.style.height = 'auto';
            el.style.height = Math.min(el.scrollHeight, 128) + 'px';
          }}
        />
      </div>

      <button
        onClick={handleSend}
        disabled={!canSend}
        aria-label="Send message"
        className={[
          'shrink-0 w-10 h-10 rounded-full flex items-center justify-center',
          'transition-all duration-150 focus:outline-none focus-visible:ring-2',
          'focus-visible:ring-brand-500 focus-visible:ring-offset-2',
          canSend
            ? 'bg-brand-500 text-white hover:bg-brand-600 active:scale-95 shadow-sm'
            : 'bg-surface-200 text-ink-300 cursor-not-allowed',
        ].join(' ')}
      >
        <svg className="w-5 h-5 translate-x-px" fill="currentColor" viewBox="0 0 24 24">
          <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
        </svg>
      </button>
    </div>
  );
};

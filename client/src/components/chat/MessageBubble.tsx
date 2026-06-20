import React from 'react';
import { Message } from '../../types';
import { formatMessageTime, formatFullDate, isSameDay } from '../../utils/formatDate';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  prevMessage?: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  prevMessage,
}) => {
  const showDateSeparator =
    !prevMessage || !isSameDay(prevMessage.createdAt, message.createdAt);

  return (
    <>
      {showDateSeparator && (
        <div className="flex items-center gap-3 my-4 px-4">
          <div className="flex-1 h-px bg-surface-200" />
          <span className="text-xs text-ink-400 font-medium shrink-0">
            {formatFullDate(message.createdAt)}
          </span>
          <div className="flex-1 h-px bg-surface-200" />
        </div>
      )}

      <div
        className={`flex items-end gap-2 px-4 py-0.5 animate-fade-in ${
          isOwn ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <div
          className={`max-w-[75%] sm:max-w-[60%] flex flex-col gap-1 ${
            isOwn ? 'items-end' : 'items-start'
          }`}
        >
          <div
            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
              isOwn
                ? 'bg-brand-500 text-white rounded-br-sm'
                : 'bg-surface-100 text-ink-900 rounded-bl-sm'
            }`}
          >
            {message.content}
          </div>
          <span className="text-[11px] text-ink-400 px-1">
            {formatMessageTime(message.createdAt)}
          </span>
        </div>
      </div>
    </>
  );
};

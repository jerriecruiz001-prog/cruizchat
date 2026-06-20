import React from 'react';

export const TypingIndicator: React.FC = () => (
  <div className="flex items-end gap-2 px-4 py-2">
    <div className="flex items-center gap-1 bg-surface-100 rounded-2xl rounded-bl-sm px-4 py-3">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full bg-ink-400"
          style={{
            animation: 'pulseDot 1.4s ease-in-out infinite',
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  </div>
);

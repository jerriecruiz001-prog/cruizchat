import React from 'react';

type AuthShowcaseProps = {
  mode: 'login' | 'register';
  children: React.ReactNode;
};

const previewMessages = [
  { author: 'Maya', text: 'Are we still meeting at 10?', time: '09:24', mine: false },
  { author: 'Alex', text: 'Yes, I just shared the room link.', time: '09:25', mine: true },
  { author: 'Noah', text: 'Perfect. I am joining now.', time: '09:25', mine: false },
];

const contacts = [
  { name: 'Maya', status: 'Typing...', color: 'bg-online' },
  { name: 'Noah', status: 'Online', color: 'bg-online' },
  { name: 'Lina', status: 'Last seen 2m ago', color: 'bg-offline' },
];

export const AuthShowcase: React.FC<AuthShowcaseProps> = ({ mode, children }) => {
  const isLogin = mode === 'login';

  return (
    <main className="min-h-screen bg-[#e9eef2] text-ink-900">
      <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,1fr)_440px]">
        <section className="relative hidden overflow-hidden bg-[#0b5e54] px-10 py-8 lg:flex lg:flex-col">
          <div className="chat-ambient" aria-hidden="true">
            <span className="ambient-orbit ambient-orbit-one" />
            <span className="ambient-orbit ambient-orbit-two" />
            <span className="ambient-orbit ambient-orbit-three" />
            <span className="ambient-dot ambient-dot-one" />
            <span className="ambient-dot ambient-dot-two" />
            <span className="ambient-dot ambient-dot-three" />
            <span className="ambient-line ambient-line-one" />
            <span className="ambient-line ambient-line-two" />
          </div>

          <div className="relative z-10 flex items-center justify-between text-white">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M4 4.75A2.75 2.75 0 016.75 2h10.5A2.75 2.75 0 0120 4.75v9.5A2.75 2.75 0 0117.25 17H9.4l-4.18 3.14A.75.75 0 014 19.54V4.75z" />
                </svg>
              </div>
              <div>
                <p className="text-lg font-bold">Pulse Chat</p>
                <p className="text-sm text-white/70">Private messaging, instantly</p>
              </div>
            </div>
            <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white/90">
              Active now
            </span>
          </div>

          <div className="relative z-10 mt-12 grid flex-1 grid-cols-[300px_minmax(0,1fr)] gap-5">
            <aside className="overflow-hidden rounded-[28px] bg-white shadow-panel-lg">
              <div className="bg-[#f0f2f5] px-5 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-ink-900">Chats</p>
                    <p className="text-xs text-ink-500">3 online now</p>
                  </div>
                  <button className="grid h-9 w-9 place-items-center rounded-full bg-[#d9fdd3] text-[#0b5e54]">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 5a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H6a1 1 0 110-2h5V6a1 1 0 011-1z" />
                    </svg>
                  </button>
                </div>
                <div className="mt-4 rounded-full bg-white px-4 py-2 text-sm text-ink-500">
                  Search or start new chat
                </div>
              </div>

              <div className="divide-y divide-surface-100">
                {contacts.map((contact) => (
                  <div key={contact.name} className="flex items-center gap-3 px-5 py-4">
                    <div className="relative grid h-12 w-12 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                      {contact.name.slice(0, 1)}
                      <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${contact.color}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink-900">{contact.name}</p>
                      <p className="truncate text-xs text-ink-500">{contact.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </aside>

            <div className="flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-[#efeae2] shadow-panel-lg">
              <div className="flex items-center gap-3 bg-[#f0f2f5] px-5 py-4">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-[#25d366] text-sm font-bold text-white">
                  P
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink-900">Pulse Team Room</p>
                  <p className="text-xs text-[#128c7e]">Maya is typing...</p>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-end gap-3 p-6">
                {previewMessages.map((message) => (
                  <div
                    key={`${message.author}-${message.time}`}
                    className={[
                      'max-w-[72%] rounded-2xl px-4 py-3 shadow-sm',
                      message.mine
                        ? 'self-end rounded-br-sm bg-[#d9fdd3]'
                        : 'self-start rounded-bl-sm bg-white',
                    ].join(' ')}
                  >
                    <p className="mb-1 text-[11px] font-semibold text-[#128c7e]">{message.author}</p>
                    <p className="text-sm leading-relaxed text-ink-900">{message.text}</p>
                    <p className="mt-1 text-right text-[11px] text-ink-500">{message.time}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 bg-[#f0f2f5] px-5 py-4">
                <div className="h-10 flex-1 rounded-full bg-white px-4 py-2 text-sm text-ink-500">
                  Write a message...
                </div>
                <div className="grid h-10 w-10 place-items-center rounded-full bg-[#128c7e] text-white">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3.4 20.4l17.45-7.48a1 1 0 000-1.84L3.4 3.6a1 1 0 00-1.35 1.2l1.8 6.2H12a1 1 0 110 2H3.85l-1.8 6.2a1 1 0 001.35 1.2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-8 grid grid-cols-3 gap-3 text-white">
            {['Private chats', 'Instant replies', 'Online presence'].map((item) => (
              <div key={item} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
                <p className="text-sm font-semibold">{item}</p>
                <p className="mt-1 text-xs text-white/65">Always in sync</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full max-w-sm">
            <div className="mb-7 lg:hidden">
              <div className="mb-4 inline-grid h-12 w-12 place-items-center rounded-2xl bg-[#128c7e] text-white shadow-panel-md">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M4 4.75A2.75 2.75 0 016.75 2h10.5A2.75 2.75 0 0120 4.75v9.5A2.75 2.75 0 0117.25 17H9.4l-4.18 3.14A.75.75 0 014 19.54V4.75z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-ink-900">Pulse Chat</h1>
              <p className="mt-1 text-sm text-ink-500">Fast, clean messaging for everyday conversations.</p>
            </div>

            <div className="rounded-[28px] border border-surface-200 bg-white p-6 shadow-panel-lg">
              <p className="text-sm font-semibold text-[#128c7e]">
                {isLogin ? 'Welcome back' : 'Create your workspace'}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-ink-900">
                {isLogin ? 'Sign in to continue chatting' : 'Start your real-time chat account'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">
                {isLogin
                  ? 'Open your conversations and keep messages moving in real time.'
                  : 'Register once, then create conversations and send live messages.'}
              </p>

              <div className="mt-6">{children}</div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              {['Secure', 'Fast', 'Live'].map((item) => (
                <div key={item} className="rounded-2xl bg-white/70 px-3 py-3 text-xs font-semibold text-ink-700 ring-1 ring-surface-200">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

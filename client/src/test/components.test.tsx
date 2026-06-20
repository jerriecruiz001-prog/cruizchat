import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// ── Mock stores and API ────────────────────────────────────────────────────────

vi.mock('../store/authStore', () => ({
  useAuthStore: vi.fn(),
}));
vi.mock('../store/conversationStore', () => ({
  useConversationStore: vi.fn(),
}));
vi.mock('../store/messageStore', () => ({
  useMessageStore: vi.fn(),
}));
vi.mock('../context/SocketContext', () => ({
  useSocket: () => ({
    isConnected: true,
    onlineUsers: new Set(),
    typingUsers: {},
    sendMessage: vi.fn(),
    startTyping: vi.fn(),
    stopTyping: vi.fn(),
  }),
}));
vi.mock('../api/auth.api');
vi.mock('../api/conversation.api', () => ({
  conversationApi: { list: vi.fn().mockResolvedValue([]) },
}));

import { useAuthStore } from '../store/authStore';
import { useConversationStore } from '../store/conversationStore';
import { useMessageStore } from '../store/messageStore';
import { LoginForm } from '../components/auth/LoginForm';
import { RegisterForm } from '../components/auth/RegisterForm';
import { MessageBubble } from '../components/chat/MessageBubble';
import { ConversationList } from '../components/chat/ConversationList';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Message } from '../types';

const mockUseAuth = useAuthStore as unknown as ReturnType<typeof vi.fn>;
const mockUseConversation = useConversationStore as unknown as ReturnType<typeof vi.fn>;
const mockUseMessage = useMessageStore as unknown as ReturnType<typeof vi.fn>;

// ── Button ────────────────────────────────────────────────────────────────────

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeTruthy();
  });

  it('shows spinner when loading', () => {
    render(<Button isLoading>Submit</Button>);
    expect(screen.getByText('Loading…')).toBeTruthy();
  });

  it('is disabled when loading', () => {
    render(<Button isLoading>Submit</Button>);
    expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true);
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Click</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

// ── Avatar ────────────────────────────────────────────────────────────────────

describe('Avatar', () => {
  it('renders initials when no src', () => {
    render(<Avatar name="Maya Stone" />);
    expect(screen.getByText('JC')).toBeTruthy();
  });

  it('renders single initial for one-word name', () => {
    render(<Avatar name="Ada" />);
    expect(screen.getByText('A')).toBeTruthy();
  });

  it('shows online dot when showStatus and isOnline', () => {
    const { container } = render(<Avatar name="Ada" isOnline showStatus />);
    const dot = container.querySelector('.bg-online');
    expect(dot).toBeTruthy();
  });

  it('shows offline dot when showStatus and not isOnline', () => {
    const { container } = render(<Avatar name="Ada" isOnline={false} showStatus />);
    const dot = container.querySelector('.bg-offline');
    expect(dot).toBeTruthy();
  });
});

// ── LoginForm ─────────────────────────────────────────────────────────────────

describe('LoginForm', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({ setAuth: vi.fn() });
  });

  const renderForm = () =>
    render(<MemoryRouter><LoginForm /></MemoryRouter>);

  it('renders email and password fields', () => {
    renderForm();
    expect(screen.getByLabelText(/email/i)).toBeTruthy();
    expect(screen.getByLabelText(/password/i)).toBeTruthy();
  });

  it('shows validation errors on empty submit', async () => {
    renderForm();
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => {
      expect(screen.getByText(/valid email/i)).toBeTruthy();
    });
  });

  it('shows password required error', async () => {
    renderForm();
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@test.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => {
      expect(screen.getByText(/password is required/i)).toBeTruthy();
    });
  });
});

// ── RegisterForm ──────────────────────────────────────────────────────────────

describe('RegisterForm', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({ setAuth: vi.fn() });
  });

  const renderForm = () =>
    render(<MemoryRouter><RegisterForm /></MemoryRouter>);

  it('renders name, email and password fields', () => {
    renderForm();
    expect(screen.getByLabelText(/full name/i)).toBeTruthy();
    expect(screen.getByLabelText(/email/i)).toBeTruthy();
    expect(screen.getByLabelText(/password/i)).toBeTruthy();
  });

  it('shows name too short error', async () => {
    renderForm();
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'J' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    await waitFor(() => {
      expect(screen.getByText(/at least 2 characters/i)).toBeTruthy();
    });
  });

  it('shows password too short error', async () => {
    renderForm();
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Jide' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'j@j.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    await waitFor(() => {
      expect(screen.getByText(/at least 6 characters/i)).toBeTruthy();
    });
  });
});

// ── MessageBubble ─────────────────────────────────────────────────────────────

describe('MessageBubble', () => {
  const baseMsg: Message = {
    _id: 'msg1',
    conversationId: 'conv1',
    senderId: 'user1',
    content: 'Hello there',
    read: false,
    createdAt: new Date().toISOString(),
  };

  it('renders message content', () => {
    render(<MessageBubble message={baseMsg} isOwn={false} />);
    expect(screen.getByText('Hello there')).toBeTruthy();
  });

  it('applies own-message styling (brand background)', () => {
    const { container } = render(<MessageBubble message={baseMsg} isOwn={true} />);
    const bubble = container.querySelector('.bg-brand-500');
    expect(bubble).toBeTruthy();
  });

  it('applies received-message styling (surface background)', () => {
    const { container } = render(<MessageBubble message={baseMsg} isOwn={false} />);
    const bubble = container.querySelector('.bg-surface-100');
    expect(bubble).toBeTruthy();
  });

  it('shows date separator when prevMessage is undefined', () => {
    const { container } = render(
      <MessageBubble message={baseMsg} isOwn={false} prevMessage={undefined} />
    );
    // Date separator has a <div> with border lines
    const separators = container.querySelectorAll('.flex-1.h-px');
    expect(separators.length).toBe(2);
  });

  it('does not show date separator when messages are on same day', () => {
    const prevMsg: Message = { ...baseMsg, _id: 'msg0', content: 'prev' };
    const { container } = render(
      <MessageBubble message={baseMsg} isOwn={false} prevMessage={prevMsg} />
    );
    const separators = container.querySelectorAll('.flex-1.h-px');
    expect(separators.length).toBe(0);
  });
});

// ── ConversationList ──────────────────────────────────────────────────────────

describe('ConversationList', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({
      user: { _id: 'me', name: 'Me', email: 'me@a.com', avatar: '', isOnline: true },
    });
    mockUseConversation.mockReturnValue({
      conversations: [],
      activeConversationId: null,
      setConversations: vi.fn(),
      setActiveConversation: vi.fn(),
    });
    mockUseMessage.mockReturnValue({
      loadingConvId: null,
    });
  });

  it('renders empty state when no conversations', async () => {
    render(
      <MemoryRouter>
        <ConversationList onNewChat={vi.fn()} />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText(/no conversations yet/i)).toBeTruthy();
    });
  });

  it('calls onNewChat when + button is clicked', async () => {
    const onNewChat = vi.fn();
    render(
      <MemoryRouter>
        <ConversationList onNewChat={onNewChat} />
      </MemoryRouter>
    );
    await waitFor(() => {
      fireEvent.click(screen.getByLabelText(/new conversation/i));
      expect(onNewChat).toHaveBeenCalledOnce();
    });
  });
});

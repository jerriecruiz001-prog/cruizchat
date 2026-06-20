import { Request } from 'express';
import { Types } from 'mongoose';

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface JwtPayload {
  userId: string;
  iat?: number;
  exp?: number;
}

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

// ─── User ─────────────────────────────────────────────────────────────────────

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  avatar: string;
  isOnline: boolean;
  lastSeen: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SafeUser {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  isOnline: boolean;
  lastSeen: Date;
  createdAt: Date;
}

// ─── Conversation ─────────────────────────────────────────────────────────────

export interface IConversation {
  _id: Types.ObjectId;
  participants: Types.ObjectId[];
  lastMessage?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Message ──────────────────────────────────────────────────────────────────

export interface IMessage {
  _id: Types.ObjectId;
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  content: string;
  read: boolean;
  createdAt: Date;
}

// ─── Socket ───────────────────────────────────────────────────────────────────

export interface SocketMessagePayload {
  conversationId: string;
  content: string;
}

export interface SocketTypingPayload {
  conversationId: string;
}

export interface ServerToClientEvents {
  'user:online': (data: { userId: string }) => void;
  'user:offline': (data: { userId: string; lastSeen: Date }) => void;
  'message:received': (message: {
    _id: string;
    conversationId: string;
    senderId: string;
    content: string;
    read: boolean;
    createdAt: Date;
  }) => void;
  'typing:started': (data: { conversationId: string; userId: string }) => void;
  'typing:stopped': (data: { conversationId: string; userId: string }) => void;
  error: (data: { message: string }) => void;
}

export interface ClientToServerEvents {
  'message:send': (payload: SocketMessagePayload) => void;
  'typing:start': (payload: SocketTypingPayload) => void;
  'typing:stop': (payload: SocketTypingPayload) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  userId: string;
}

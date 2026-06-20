import { Socket } from 'socket.io';
import mongoose from 'mongoose';
import Message from '../models/Message';
import Conversation from '../models/Conversation';
import User from '../models/User';
import { TypedServer } from './socket.server';
import { SocketMessagePayload, SocketTypingPayload } from '../types';

// ─── In-memory presence map ───────────────────────────────────────────────────
// socketId → userId  (one user can have multiple sockets/tabs)
export const onlineUsers = new Map<string, string>();

// userId → Set<socketId>
export const userSockets = new Map<string, Set<string>>();

// ─── Register handlers for one socket ────────────────────────────────────────

export const registerSocketHandlers = (
  io: TypedServer,
  socket: Socket
): void => {
  const userId = socket.data['userId'] as string;

  // ── Join personal room ─────────────────────────────────────────────────────
  socket.join(`user:${userId}`);

  // ── Track presence ─────────────────────────────────────────────────────────
  onlineUsers.set(socket.id, userId);

  if (!userSockets.has(userId)) {
    userSockets.set(userId, new Set());
  }
  userSockets.get(userId)!.add(socket.id);

  // Mark online in DB (fire-and-forget)
  User.findByIdAndUpdate(userId, { isOnline: true }).catch(console.error);

  // Broadcast to all that this user is online (only on first connection)
  if (userSockets.get(userId)!.size === 1) {
    socket.broadcast.emit('user:online', { userId });
  }

  // ── message:send ───────────────────────────────────────────────────────────
  socket.on('message:send', async (payload: SocketMessagePayload) => {
    try {
      const { conversationId, content } = payload;

      // Validate
      if (!conversationId || !content || content.trim().length === 0) {
        socket.emit('error', { message: 'conversationId and content are required' });
        return;
      }
      if (content.length > 2000) {
        socket.emit('error', { message: 'Message too long (max 2000 chars)' });
        return;
      }
      if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        socket.emit('error', { message: 'Invalid conversationId' });
        return;
      }

      // Verify conversation exists and caller is a participant
      const conversation = await Conversation.findById(conversationId);
      if (!conversation) {
        socket.emit('error', { message: 'Conversation not found' });
        return;
      }

      const isParticipant = conversation.participants.some(
        (p) => p.toString() === userId
      );
      if (!isParticipant) {
        socket.emit('error', { message: 'Not a participant' });
        return;
      }

      // Persist message
      const message = await Message.create({
        conversationId,
        senderId: userId,
        content: content.trim(),
      });

      // Update conversation's lastMessage + updatedAt
      await Conversation.findByIdAndUpdate(conversationId, {
        lastMessage: message._id,
        updatedAt: new Date(),
      });

      const messagePayload = {
        _id: message._id.toString(),
        conversationId,
        senderId: userId,
        content: message.content,
        read: message.read,
        createdAt: message.createdAt,
      };

      // Deliver to all participants (including sender's other tabs)
      conversation.participants.forEach((participantId) => {
        io.to(`user:${participantId.toString()}`).emit(
          'message:received',
          messagePayload
        );
      });
    } catch (err) {
      console.error('message:send error:', err);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // ── typing:start ───────────────────────────────────────────────────────────
  socket.on('typing:start', async (payload: SocketTypingPayload) => {
    try {
      const { conversationId } = payload;
      if (!conversationId) return;

      const conversation = await Conversation.findById(conversationId);
      if (!conversation) return;

      conversation.participants.forEach((participantId) => {
        if (participantId.toString() !== userId) {
          io.to(`user:${participantId.toString()}`).emit('typing:started', {
            conversationId,
            userId,
          });
        }
      });
    } catch (err) {
      console.error('typing:start error:', err);
    }
  });

  // ── typing:stop ────────────────────────────────────────────────────────────
  socket.on('typing:stop', async (payload: SocketTypingPayload) => {
    try {
      const { conversationId } = payload;
      if (!conversationId) return;

      const conversation = await Conversation.findById(conversationId);
      if (!conversation) return;

      conversation.participants.forEach((participantId) => {
        if (participantId.toString() !== userId) {
          io.to(`user:${participantId.toString()}`).emit('typing:stopped', {
            conversationId,
            userId,
          });
        }
      });
    } catch (err) {
      console.error('typing:stop error:', err);
    }
  });

  // ── disconnect ─────────────────────────────────────────────────────────────
  socket.on('disconnect', async () => {
    onlineUsers.delete(socket.id);

    const sockets = userSockets.get(userId);
    if (sockets) {
      sockets.delete(socket.id);
      if (sockets.size === 0) {
        // All tabs closed — user is truly offline
        userSockets.delete(userId);
        const lastSeen = new Date();

        User.findByIdAndUpdate(userId, {
          isOnline: false,
          lastSeen,
        }).catch(console.error);

        io.emit('user:offline', { userId, lastSeen });
      }
    }
  });
};

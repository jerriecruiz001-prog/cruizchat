import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Conversation from '../models/Conversation';
import User from '../models/User';
import { AppError } from '../middleware/error.middleware';
import { createConversationSchema } from '../validators/message.validator';
import { AuthenticatedRequest } from '../types';

// ─── POST /api/conversations ──────────────────────────────────────────────────
// Create or return existing 1:1 conversation

export const createConversation = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { participantId } = createConversationSchema.parse(req.body);
    const myId = req.userId!;

    if (participantId === myId) {
      throw new AppError('Cannot start a conversation with yourself', 400);
    }

    // Verify the other participant exists
    const participant = await User.findById(participantId, '_id name email avatar');
    if (!participant) {
      throw new AppError('User not found', 404);
    }

    const myObjectId = new mongoose.Types.ObjectId(myId);
    const theirObjectId = new mongoose.Types.ObjectId(participantId);

    // Check if a conversation between these two already exists
    let conversation = await Conversation.findOne({
      participants: { $all: [myObjectId, theirObjectId], $size: 2 },
    })
      .populate('participants', '_id name email avatar isOnline lastSeen')
      .populate('lastMessage');

    if (conversation) {
      res.status(200).json({ conversation });
      return;
    }

    // Create new conversation
    const created = await Conversation.create({
      participants: [myObjectId, theirObjectId],
    });

    conversation = await Conversation.findById(created._id)
      .populate('participants', '_id name email avatar isOnline lastSeen')
      .populate('lastMessage');

    res.status(201).json({ conversation });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/conversations ───────────────────────────────────────────────────
// Return all conversations for the authenticated user

export const listConversations = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const myObjectId = new mongoose.Types.ObjectId(req.userId!);

    const conversations = await Conversation.find({
      participants: myObjectId,
    })
      .populate('participants', '_id name email avatar isOnline lastSeen')
      .populate('lastMessage')
      .sort({ updatedAt: -1 });

    res.status(200).json({ conversations });
  } catch (err) {
    next(err);
  }
};

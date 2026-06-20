import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Message from '../models/Message';
import Conversation from '../models/Conversation';
import { AppError } from '../middleware/error.middleware';
import { AuthenticatedRequest } from '../types';

// ─── GET /api/messages/:conversationId ───────────────────────────────────────

export const getMessages = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { conversationId } = req.params;
    const myId = req.userId!;

    // Validate conversationId format
    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      throw new AppError('Invalid conversation ID', 400);
    }

    // Verify conversation exists and caller is a participant
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      throw new AppError('Conversation not found', 404);
    }

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === myId
    );
    if (!isParticipant) {
      throw new AppError('You are not a participant in this conversation', 403);
    }

    // Pagination
    const page = Math.max(1, parseInt(String(req.query['page'] || '1'), 10));
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query['limit'] || '50'), 10)));
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      Message.find({ conversationId })
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit),
      Message.countDocuments({ conversationId }),
    ]);

    res.status(200).json({
      messages,
      pagination: {
        page,
        limit,
        total,
        hasMore: skip + messages.length < total,
      },
    });
  } catch (err) {
    next(err);
  }
};

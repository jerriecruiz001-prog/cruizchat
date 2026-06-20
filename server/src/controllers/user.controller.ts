import { Response, NextFunction } from 'express';
import User from '../models/User';
import { AuthenticatedRequest } from '../types';
import { searchQuerySchema } from '../validators/user.validator';

const SAFE_FIELDS = '_id name email avatar isOnline lastSeen createdAt';

// ─── GET /api/users ───────────────────────────────────────────────────────────
// Returns all users except the caller

export const listUsers = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const users = await User.find(
      { _id: { $ne: req.userId } },
      SAFE_FIELDS
    ).sort({ name: 1 });

    res.status(200).json({ users });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/users/search?q= ─────────────────────────────────────────────────
// Case-insensitive search on name or email, excludes caller

export const searchUsers = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { q } = searchQuerySchema.parse(req.query);

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');

    const users = await User.find(
      {
        _id: { $ne: req.userId },
        $or: [{ name: regex }, { email: regex }],
      },
      SAFE_FIELDS
    )
      .limit(20)
      .sort({ name: 1 });

    res.status(200).json({ users });
  } catch (err) {
    next(err);
  }
};

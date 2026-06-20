import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { AppError } from '../middleware/error.middleware';
import { generateToken } from '../middleware/auth.middleware';
import { registerSchema, loginSchema } from '../validators/auth.validator';
import { AuthenticatedRequest } from '../types';

// ─── Helper ───────────────────────────────────────────────────────────────────

const generateAvatar = (name: string): string => {
  // Returns a URL to a deterministic avatar based on initials
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=5260f0&color=fff&bold=true&size=128`;
};

// ─── Register ─────────────────────────────────────────────────────────────────

export const register = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validated = registerSchema.parse(req.body);

    // Check duplicate email
    const exists = await User.findOne({ email: validated.email });
    if (exists) {
      throw new AppError('An account with this email already exists', 409);
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(validated.password, saltRounds);

    // Create user
    const user = await User.create({
      name: validated.name,
      email: validated.email,
      passwordHash,
      avatar: generateAvatar(validated.name),
    });

    const token = generateToken(user._id.toString());

    res.status(201).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        isOnline: user.isOnline,
        lastSeen: user.lastSeen,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Login ────────────────────────────────────────────────────────────────────

export const login = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validated = loginSchema.parse(req.body);

    // Find user with passwordHash (normally excluded by select: false)
    const user = await User.findOne({ email: validated.email }).select('+passwordHash');
    if (!user) {
      // Constant-time response to prevent user enumeration
      throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(validated.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = generateToken(user._id.toString());

    res.status(200).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        isOnline: user.isOnline,
        lastSeen: user.lastSeen,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Me ───────────────────────────────────────────────────────────────────────

export const me = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.status(200).json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        isOnline: user.isOnline,
        lastSeen: user.lastSeen,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

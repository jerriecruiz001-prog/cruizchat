/**
 * Phase 2 — Auth unit/integration tests
 * Models are mocked — no real DB or binary required.
 */
import request from 'supertest';
import { app } from '../index';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// ─── Mock the User model ───────────────────────────────────────────────────────
jest.mock('../models/User');
import User from '../models/User';
const MockUser = User as jest.Mocked<typeof User>;

const BASE = '/api/auth';

const fakeUser = {
  _id: 'user_abc123',
  name: 'Maya Stone',
  email: 'maya@pulse.dev',
  passwordHash: '',   // filled in beforeAll
  avatar: 'https://ui-avatars.com/api/?name=JC',
  isOnline: false,
  lastSeen: new Date(),
  createdAt: new Date(),
};

beforeAll(async () => {
  fakeUser.passwordHash = await bcrypt.hash('secret123', 10);
});

beforeEach(() => {
  jest.clearAllMocks();
});

// ─── Register ─────────────────────────────────────────────────────────────────

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token + user object', async () => {
    (MockUser.findOne as jest.Mock).mockResolvedValue(null);     // no existing user
    (MockUser.create as jest.Mock).mockResolvedValue(fakeUser);  // creation succeeds

    const res = await request(app).post(`${BASE}/register`).send({
      name: 'Maya Stone',
      email: 'maya@pulse.dev',
      password: 'secret123',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user.email).toBe('maya@pulse.dev');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('returns 409 when email already exists', async () => {
    (MockUser.findOne as jest.Mock).mockResolvedValue(fakeUser); // duplicate

    const res = await request(app).post(`${BASE}/register`).send({
      name: 'Maya Stone',
      email: 'maya@pulse.dev',
      password: 'secret123',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 when name is missing', async () => {
    const res = await request(app).post(`${BASE}/register`).send({
      email: 'maya@pulse.dev',
      password: 'secret123',
    });
    expect(res.status).toBe(400);
    expect(res.body.errors?.name).toBeDefined();
  });

  it('returns 400 when email is invalid', async () => {
    const res = await request(app).post(`${BASE}/register`).send({
      name: 'Maya Stone',
      email: 'not-an-email',
      password: 'secret123',
    });
    expect(res.status).toBe(400);
    expect(res.body.errors?.email).toBeDefined();
  });

  it('returns 400 when password is too short', async () => {
    const res = await request(app).post(`${BASE}/register`).send({
      name: 'Maya Stone',
      email: 'maya@pulse.dev',
      password: '123',
    });
    expect(res.status).toBe(400);
    expect(res.body.errors?.password).toBeDefined();
  });

  it('returns 400 when name is too short', async () => {
    const res = await request(app).post(`${BASE}/register`).send({
      name: 'J',
      email: 'maya@pulse.dev',
      password: 'secret123',
    });
    expect(res.status).toBe(400);
    expect(res.body.errors?.name).toBeDefined();
  });
});

// ─── Login ────────────────────────────────────────────────────────────────────

describe('POST /api/auth/login', () => {
  it('returns token for valid credentials', async () => {
    // findOne with .select('+passwordHash') must return user with hash
    (MockUser.findOne as jest.Mock).mockReturnValue({
      select: jest.fn().mockResolvedValue(fakeUser),
    });

    const res = await request(app).post(`${BASE}/login`).send({
      email: 'maya@pulse.dev',
      password: 'secret123',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('maya@pulse.dev');
  });

  it('returns 401 for wrong password', async () => {
    (MockUser.findOne as jest.Mock).mockReturnValue({
      select: jest.fn().mockResolvedValue(fakeUser),
    });

    const res = await request(app).post(`${BASE}/login`).send({
      email: 'maya@pulse.dev',
      password: 'wrongpassword',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns 401 for non-existent email', async () => {
    (MockUser.findOne as jest.Mock).mockReturnValue({
      select: jest.fn().mockResolvedValue(null),
    });

    const res = await request(app).post(`${BASE}/login`).send({
      email: 'nobody@example.com',
      password: 'secret123',
    });

    expect(res.status).toBe(401);
  });

  it('returns 400 for invalid email format', async () => {
    const res = await request(app).post(`${BASE}/login`).send({
      email: 'bad-email',
      password: 'secret123',
    });
    expect(res.status).toBe(400);
  });

  it('does not expose passwordHash in response', async () => {
    (MockUser.findOne as jest.Mock).mockReturnValue({
      select: jest.fn().mockResolvedValue(fakeUser),
    });

    const res = await request(app).post(`${BASE}/login`).send({
      email: 'maya@pulse.dev',
      password: 'secret123',
    });

    expect(res.body.user?.passwordHash).toBeUndefined();
  });
});

// ─── Me ───────────────────────────────────────────────────────────────────────

describe('GET /api/auth/me', () => {
  const validToken = jwt.sign(
    { userId: fakeUser._id },
    process.env['JWT_SECRET'] || 'pulse-chat-dev-secret-2024-change-in-prod'
  );

  it('returns user profile for valid token', async () => {
    (MockUser.findById as jest.Mock).mockResolvedValue(fakeUser);

    const res = await request(app)
      .get(`${BASE}/me`)
      .set('Authorization', `Bearer ${validToken}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(fakeUser.email);
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('returns 401 with no token', async () => {
    const res = await request(app).get(`${BASE}/me`);
    expect(res.status).toBe(401);
  });

  it('returns 401 with invalid token', async () => {
    const res = await request(app)
      .get(`${BASE}/me`)
      .set('Authorization', 'Bearer invalid.token.here');
    expect(res.status).toBe(401);
  });

  it('returns 401 with malformed Authorization header', async () => {
    const res = await request(app)
      .get(`${BASE}/me`)
      .set('Authorization', 'NotBearer abc');
    expect(res.status).toBe(401);
  });

  it('returns 404 when user no longer exists', async () => {
    (MockUser.findById as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .get(`${BASE}/me`)
      .set('Authorization', `Bearer ${validToken}`);

    expect(res.status).toBe(404);
  });
});

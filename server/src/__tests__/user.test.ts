import request from 'supertest';
import jwt from 'jsonwebtoken';
import { app } from '../index';

jest.mock('../models/User');
import User from '../models/User';
const MockUser = User as jest.Mocked<typeof User>;

const SECRET = process.env['JWT_SECRET'] || 'pulse-chat-dev-secret-2024-change-in-prod';
const myId = 'user_me_001';
const token = jwt.sign({ userId: myId }, SECRET);
const AUTH = { Authorization: `Bearer ${token}` };

const fakeUsers = [
  { _id: 'user_001', name: 'Ada Obi',   email: 'ada@pulse.dev',  isOnline: true  },
  { _id: 'user_002', name: 'Emeka Nwa', email: 'emeka@pulse.dev', isOnline: false },
];

// Chainable mock: User.find().sort()
const makeFindMock = (result: typeof fakeUsers) => ({
  sort: jest.fn().mockResolvedValue(result),
});
const makeFindLimitMock = (result: typeof fakeUsers) => ({
  limit: jest.fn().mockReturnValue({ sort: jest.fn().mockResolvedValue(result) }),
});

beforeEach(() => jest.clearAllMocks());

describe('GET /api/users', () => {
  it('returns all users except self', async () => {
    (MockUser.find as jest.Mock).mockReturnValue(makeFindMock(fakeUsers));

    const res = await request(app).get('/api/users').set(AUTH);

    expect(res.status).toBe(200);
    expect(res.body.users).toHaveLength(2);
    // Verify $ne: myId was passed
    const findCall = (MockUser.find as jest.Mock).mock.calls[0][0];
    expect(findCall._id.$ne).toBe(myId);
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/users/search', () => {
  it('returns users matching query', async () => {
    (MockUser.find as jest.Mock).mockReturnValue(makeFindLimitMock([fakeUsers[0]]));

    const res = await request(app).get('/api/users/search?q=Ada').set(AUTH);

    expect(res.status).toBe(200);
    expect(res.body.users).toHaveLength(1);
    expect(res.body.users[0].name).toBe('Ada Obi');
  });

  it('returns 400 when q is missing', async () => {
    const res = await request(app).get('/api/users/search').set(AUTH);
    expect(res.status).toBe(400);
  });

  it('returns 400 when q is empty string', async () => {
    const res = await request(app).get('/api/users/search?q=').set(AUTH);
    expect(res.status).toBe(400);
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/users/search?q=Ada');
    expect(res.status).toBe(401);
  });

  it('excludes the requesting user from results', async () => {
    (MockUser.find as jest.Mock).mockReturnValue(makeFindLimitMock(fakeUsers));
    await request(app).get('/api/users/search?q=a').set(AUTH);

    const findCall = (MockUser.find as jest.Mock).mock.calls[0][0];
    expect(findCall._id.$ne).toBe(myId);
  });
});

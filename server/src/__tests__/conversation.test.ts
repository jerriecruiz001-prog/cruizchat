import request from 'supertest';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { app } from '../index';

jest.mock('../models/Conversation');
jest.mock('../models/Message');
jest.mock('../models/User');

import Conversation from '../models/Conversation';
import Message from '../models/Message';
import User from '../models/User';

const MockConversation = Conversation as jest.Mocked<typeof Conversation>;
const MockMessage = Message as jest.Mocked<typeof Message>;
const MockUser = User as jest.Mocked<typeof User>;

const SECRET = process.env['JWT_SECRET'] || 'pulse-chat-dev-secret-2024-change-in-prod';
const myId = new mongoose.Types.ObjectId().toHexString();
const otherId = new mongoose.Types.ObjectId().toHexString();
const convId = new mongoose.Types.ObjectId().toHexString();

const token = jwt.sign({ userId: myId }, SECRET);
const AUTH = { Authorization: `Bearer ${token}` };

const fakeConv = {
  _id: convId,
  participants: [
    { _id: myId,    name: 'Me',    email: 'me@a.com',    isOnline: true  },
    { _id: otherId, name: 'Other', email: 'other@a.com', isOnline: false },
  ],
  lastMessage: null,
  updatedAt: new Date().toISOString(),
};

const fakeMessages = [
  { _id: 'msg1', conversationId: convId, senderId: myId,    content: 'Hey!',  createdAt: new Date() },
  { _id: 'msg2', conversationId: convId, senderId: otherId, content: 'Hello!', createdAt: new Date() },
];

// Chainable populate mock
const makePopulateMock = (result: unknown) => {
  const chain = { populate: jest.fn() };
  chain.populate.mockReturnValue({ populate: jest.fn().mockResolvedValue(result) });
  return chain;
};

beforeEach(() => jest.clearAllMocks());

// ─── Conversations ────────────────────────────────────────────────────────────

describe('POST /api/conversations', () => {
  it('creates a new conversation', async () => {
    (MockUser.findById as jest.Mock).mockResolvedValue({ _id: otherId, name: 'Other' });
    // findOne returns null (no existing conv)
    (MockConversation.findOne as jest.Mock).mockReturnValue(makePopulateMock(null));
    // create returns doc with _id
    (MockConversation.create as jest.Mock).mockResolvedValue({ _id: convId });
    // findById for the new conv
    (MockConversation.findById as jest.Mock).mockReturnValue(makePopulateMock(fakeConv));

    const res = await request(app)
      .post('/api/conversations')
      .set(AUTH)
      .send({ participantId: otherId });

    expect(res.status).toBe(201);
    expect(res.body.conversation._id).toBe(convId);
  });

  it('returns existing conversation if one already exists', async () => {
    (MockUser.findById as jest.Mock).mockResolvedValue({ _id: otherId });
    (MockConversation.findOne as jest.Mock).mockReturnValue(makePopulateMock(fakeConv));

    const res = await request(app)
      .post('/api/conversations')
      .set(AUTH)
      .send({ participantId: otherId });

    expect(res.status).toBe(200);
    expect(res.body.conversation._id).toBe(convId);
  });

  it('returns 400 when trying to message self', async () => {
    const res = await request(app)
      .post('/api/conversations')
      .set(AUTH)
      .send({ participantId: myId });

    expect(res.status).toBe(400);
  });

  it('returns 400 with invalid participantId', async () => {
    const res = await request(app)
      .post('/api/conversations')
      .set(AUTH)
      .send({ participantId: 'not-an-objectid' });

    expect(res.status).toBe(400);
  });

  it('returns 404 when participant does not exist', async () => {
    (MockUser.findById as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .post('/api/conversations')
      .set(AUTH)
      .send({ participantId: otherId });

    expect(res.status).toBe(404);
  });

  it('returns 401 without token', async () => {
    const res = await request(app)
      .post('/api/conversations')
      .send({ participantId: otherId });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/conversations', () => {
  it('returns conversations sorted by updatedAt desc', async () => {
    const sortMock = jest.fn().mockResolvedValue([fakeConv]);
    const pop2Mock = jest.fn().mockReturnValue({ sort: sortMock });
    const pop1Mock = jest.fn().mockReturnValue({ populate: pop2Mock });
    (MockConversation.find as jest.Mock).mockReturnValue({ populate: pop1Mock });

    const res = await request(app).get('/api/conversations').set(AUTH);

    expect(res.status).toBe(200);
    expect(res.body.conversations).toHaveLength(1);
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/conversations');
    expect(res.status).toBe(401);
  });
});

// ─── Messages ─────────────────────────────────────────────────────────────────

describe('GET /api/messages/:conversationId', () => {
  const fakeConvDoc = {
    _id: convId,
    participants: [
      { toString: () => myId },
      { toString: () => otherId },
    ],
  };

  it('returns messages for a participant', async () => {
    (MockConversation.findById as jest.Mock).mockResolvedValue(fakeConvDoc);

    const limitMock = jest.fn().mockResolvedValue(fakeMessages);
    const skipMock  = jest.fn().mockReturnValue({ limit: limitMock });
    const sortMock  = jest.fn().mockReturnValue({ skip: skipMock });
    (MockMessage.find as jest.Mock).mockReturnValue({ sort: sortMock });
    (MockMessage.countDocuments as jest.Mock).mockResolvedValue(2);

    const res = await request(app)
      .get(`/api/messages/${convId}`)
      .set(AUTH);

    expect(res.status).toBe(200);
    expect(res.body.messages).toHaveLength(2);
    expect(res.body.pagination.total).toBe(2);
    expect(res.body.pagination.hasMore).toBe(false);
  });

  it('returns 403 for non-participant', async () => {
    const strangerToken = jwt.sign({ userId: new mongoose.Types.ObjectId().toHexString() }, SECRET);
    (MockConversation.findById as jest.Mock).mockResolvedValue(fakeConvDoc);

    const res = await request(app)
      .get(`/api/messages/${convId}`)
      .set('Authorization', `Bearer ${strangerToken}`);

    expect(res.status).toBe(403);
  });

  it('returns 404 for non-existent conversation', async () => {
    (MockConversation.findById as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .get(`/api/messages/${convId}`)
      .set(AUTH);

    expect(res.status).toBe(404);
  });

  it('returns 400 for invalid conversation ID format', async () => {
    const res = await request(app)
      .get('/api/messages/not-a-valid-id')
      .set(AUTH);

    expect(res.status).toBe(400);
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get(`/api/messages/${convId}`);
    expect(res.status).toBe(401);
  });
});

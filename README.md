# Pulse Chat

A production-quality real-time chat application built with the MERN stack, TypeScript, Socket.IO, and Tailwind CSS.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, TypeScript, Vite, Tailwind CSS |
| Backend    | Node.js, Express, TypeScript        |
| Database   | MongoDB, Mongoose                   |
| Realtime   | Socket.IO                           |
| Auth       | JWT, bcryptjs                       |
| Validation | Zod                                 |
| State      | Zustand                             |
| Testing    | Jest + Supertest (server), Vitest + Testing Library (client) |

---

## Features

- Register / Login / Logout with JWT
- Search users by name or email
- Start 1:1 conversations
- Send and receive messages in real time (< 200ms)
- Full chat history with pagination
- Online / offline presence indicators
- Typing indicators with debounce
- Auto-reconnect on network drop
- Mobile responsive (375px+)
- Empty states and loading states throughout

---

## Project Structure

```
pulse-chat/
├── server/          Node.js + Express + Socket.IO API
│   └── src/
│       ├── config/       DB + env
│       ├── controllers/  Business logic
│       ├── middleware/   Auth + error handling
│       ├── models/       Mongoose models
│       ├── routes/       Express routers
│       ├── socket/       Socket.IO server + handlers
│       ├── types/        Shared TypeScript interfaces
│       └── validators/   Zod schemas
│
└── client/          React + Vite + Tailwind frontend
    └── src/
        ├── api/          Axios API layer
        ├── components/   UI atoms, auth, chat, modals
        ├── context/      Socket context
        ├── pages/        LoginPage, RegisterPage, ChatPage
        ├── store/        Zustand stores
        ├── types/        Shared TypeScript types
        └── utils/        Date formatting, initials
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally on port `27017`

### 1. Clone and install

```bash
git clone <repo>
cd pulse-chat

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure environment

```bash
cd server
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET
```

### 3. Run in development

Open two terminals:

```bash
# Terminal 1 — server (port 5003)
cd server && npm run dev

# Terminal 2 — client (port 5176)
cd client && npm run dev
```

Visit `http://localhost:5176`

### Seed demo database

```bash
pnpm --filter pulse-chat-server seed
```

Demo login:

```bash
maya@pulsechat.test
password123
```

The MongoDB database is `pulse-chat` and uses the `users`, `conversations`, and `messages` collections.

### 4. Run tests

```bash
# Server tests
cd server && npm test

# Client tests
cd client && npm test
```

---

## API Reference

| Method | Route                          | Auth | Description            |
|--------|--------------------------------|------|------------------------|
| POST   | /api/auth/register             | —    | Create account         |
| POST   | /api/auth/login                | —    | Sign in, get JWT       |
| GET    | /api/auth/me                   | ✓    | Get own profile        |
| GET    | /api/users                     | ✓    | List all users         |
| GET    | /api/users/search?q=           | ✓    | Search users           |
| POST   | /api/conversations             | ✓    | Create/get conversation|
| GET    | /api/conversations             | ✓    | List my conversations  |
| GET    | /api/messages/:conversationId  | ✓    | Get messages (paginated)|

## Socket Events

| Direction       | Event             | Payload                                    |
|-----------------|-------------------|--------------------------------------------|
| Client → Server | `message:send`    | `{ conversationId, content }`              |
| Client → Server | `typing:start`    | `{ conversationId }`                       |
| Client → Server | `typing:stop`     | `{ conversationId }`                       |
| Server → Client | `message:received`| `{ _id, conversationId, senderId, content, createdAt }` |
| Server → Client | `user:online`     | `{ userId }`                               |
| Server → Client | `user:offline`    | `{ userId, lastSeen }`                     |
| Server → Client | `typing:started`  | `{ conversationId, userId }`               |
| Server → Client | `typing:stopped`  | `{ conversationId, userId }`               |

---

## Test Results

```
Server  — 40 tests passing (scaffold, auth, users, conversations, messages)
Client  — 21 tests passing (Button, Avatar, LoginForm, RegisterForm, MessageBubble, ConversationList)
Total   — 61 tests, 0 failures
```

---

## Out of Scope (MVP)

Voice/video calls, group chats, file uploads, reactions, stories, E2E encryption.
Planned for post-launch phases.

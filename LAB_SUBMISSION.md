# Pulse Chat Lab Submission

## What Was Built

Pulse Chat is a MERN real-time messaging application inspired by modern chat tools. It includes authentication, user search, one-to-one conversations, persistent chat history, online status, typing indicators, and Socket.IO real-time delivery.

## Run The App

```bash
pnpm install
pnpm dev
```

Frontend:

```bash
http://127.0.0.1:5176
```

Backend:

```bash
http://127.0.0.1:5003
```

Health check:

```bash
http://127.0.0.1:5003/health
```

## Database

The database is MongoDB.

Connection string:

```bash
mongodb://localhost:27017/pulse-chat
```

Database name:

```bash
pulse-chat
```

Main collections:

```bash
users
conversations
messages
```

Seed demo data:

```bash
pnpm --filter pulse-chat-server seed
```

Demo login:

```bash
maya@pulsechat.test
password123
```

## Lab Phases Covered

1. Project setup and database configuration: Express, React, TypeScript, MongoDB, Mongoose models.
2. User authentication: Register, login, JWT, protected API routes.
3. Chat room/conversation creation: Search users and start one-to-one conversations.
4. Real-time messaging: Socket.IO sends and receives messages instantly.
5. User interface and styling: Messenger-style UI with responsive login, chat list, chat window, online state, and typing indicators.
6. Deployment readiness: Environment configuration, build scripts, and production build.

## Build Verification

```bash
pnpm --filter pulse-chat-server build
pnpm --filter pulse-chat-client build
```

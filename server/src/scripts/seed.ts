import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db';
import Conversation from '../models/Conversation';
import Message from '../models/Message';
import User from '../models/User';

const demoUsers = [
  { name: 'Maya Stone', email: 'maya@pulsechat.test', password: 'password123' },
  { name: 'Alex Reed', email: 'alex@pulsechat.test', password: 'password123' },
  { name: 'Noah Blake', email: 'noah@pulsechat.test', password: 'password123' },
];

const avatarFor = (name: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=128c7e&color=fff&bold=true&size=128`;

const run = async () => {
  await connectDB();

  const emails = demoUsers.map((user) => user.email);
  const existingUsers = await User.find({ email: { $in: emails } }).select('_id');
  const existingIds = existingUsers.map((user) => user._id);

  await Message.deleteMany({ senderId: { $in: existingIds } });
  await Conversation.deleteMany({ participants: { $in: existingIds } });
  await User.deleteMany({ email: { $in: emails } });

  const passwordHash = await bcrypt.hash('password123', 12);
  const users = await User.insertMany(
    demoUsers.map((user, index) => ({
      ...user,
      passwordHash,
      avatar: avatarFor(user.name),
      isOnline: index < 2,
      lastSeen: new Date(Date.now() - index * 1000 * 60 * 5),
    }))
  );

  const [maya, alex, noah] = users;

  const conversationOne = await Conversation.create({
    participants: [maya._id, alex._id],
  });
  const conversationTwo = await Conversation.create({
    participants: [maya._id, noah._id],
  });

  const messages = await Message.insertMany([
    {
      conversationId: conversationOne._id,
      senderId: alex._id,
      content: 'Welcome to Pulse Chat. Your messages are ready.',
      read: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 9),
    },
    {
      conversationId: conversationOne._id,
      senderId: maya._id,
      content: 'Realtime messaging is working instantly.',
      read: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 7),
    },
    {
      conversationId: conversationTwo._id,
      senderId: noah._id,
      content: 'Search users, start a chat, and send messages instantly.',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 4),
    },
  ]);

  conversationOne.lastMessage = messages[1]._id;
  conversationTwo.lastMessage = messages[2]._id;
  await conversationOne.save();
  await conversationTwo.save();

  console.log('Seed complete');
  console.log('Database: pulse-chat');
  console.log('Collections: users, conversations, messages');
  console.log('Login: maya@pulsechat.test / password123');

  await disconnectDB();
};

run().catch(async (error) => {
  console.error(error);
  await disconnectDB();
  process.exit(1);
});

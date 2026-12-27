import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import User from '../models/User.js';
import { ChatError, markRead, sendMessage } from '../services/chatService.js';

const room = (userId) => `user:${userId}`;

// Plain data for the client; same shape as the REST responses
const payload = ({ message, conversation, chat }) => ({
  courseId: String(chat.course),
  studentId: String(chat.student),
  message: message.toObject(),
  conversationId: String(conversation._id),
});

const fail = (ack, err) => {
  const known = err instanceof ChatError;
  if (!known) console.error('Socket error:', err);
  ack?.({ ok: false, message: known ? err.message : 'Something went wrong. Please try again.' });
};

export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true },
  });

  // Same checks as the HTTP `protect` middleware: valid JWT, user exists, not suspended
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('NO_TOKEN'));
      let decoded;
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
      } catch (err) {
        return next(new Error(err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID'));
      }
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('TOKEN_INVALID'));
      if (user.status === 'suspended') return next(new Error('SUSPENDED'));
      socket.user = user;
      next();
    } catch (err) {
      next(err);
    }
  });

  io.on('connection', (socket) => {
    const { user } = socket;
    socket.join(room(user._id)); // every tab of this account shares one room

    // At most 20 messages per 10 seconds per connection
    let sent = [];
    const tooFast = () => {
      const now = Date.now();
      sent = sent.filter((t) => now - t < 10000);
      if (sent.length >= 20) return true;
      sent.push(now);
      return false;
    };

    socket.on('message:send', async (data, ack) => {
      try {
        if (tooFast()) throw new ChatError(429, 'You are sending messages too fast');
        const result = await sendMessage(user, data?.courseId, data?.studentId, data?.text);
        const out = payload(result);
        io.to(room(result.chat.student)).to(room(result.chat.tutor)).emit('message:new', out);
        ack?.({ ok: true, ...out });
      } catch (err) {
        fail(ack, err);
      }
    });

    socket.on('conversation:read', async (data, ack) => {
      try {
        const { chat } = await markRead(user, data?.courseId, data?.studentId);
        // Tell the reader's other tabs so the unread badge clears everywhere
        io.to(room(user._id)).emit('conversation:read', {
          courseId: String(chat.course),
          studentId: String(chat.student),
        });
        ack?.({ ok: true });
      } catch (err) {
        fail(ack, err);
      }
    });
  });

  return io;
};
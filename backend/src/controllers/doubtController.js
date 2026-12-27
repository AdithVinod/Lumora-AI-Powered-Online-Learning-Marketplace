import Conversation from '../models/Conversation.js';
import { ChatError, getMessages, markRead, sendMessage } from '../services/chatService.js';

const handle = (err, res, next) =>
  err instanceof ChatError ? res.status(err.status).json({ message: err.message }) : next(err);

// GET /api/doubts/conversations  -> my conversations as a student and as a tutor, newest first
export const listConversations = async (req, res, next) => {
  try {
    const me = req.user._id;
    const rows = await Conversation.find({ $or: [{ student: me }, { tutor: me }] })
      .sort({ 'lastMessage.at': -1, _id: -1 })
      .limit(100)
      .populate('course', 'title')
      .populate('student', 'name avatar')
      .populate('tutor', 'name avatar')
      .lean();

    const conversations = rows
      .filter((c) => c.course && c.student && c.tutor)
      .map((c) => {
        const asStudent = c.student._id.equals(me);
        return {
          _id: c._id,
          course: c.course,
          student: c.student,
          tutor: c.tutor,
          as: asStudent ? 'student' : 'tutor',
          with: asStudent ? c.tutor : c.student,
          lastMessage: c.lastMessage,
          unread: asStudent ? c.unreadForStudent : c.unreadForTutor,
        };
      });
    res.json({ conversations, unreadTotal: conversations.reduce((n, c) => n + c.unread, 0) });
  } catch (err) {
    next(err);
  }
};

// GET /api/doubts/:courseId/messages?student=<id>&before=<messageId>
export const history = async (req, res, next) => {
  try {
    const { messages, hasMore } = await getMessages(req.user, req.params.courseId, req.query.student, {
      before: req.query.before,
      limit: req.query.limit,
    });
    res.json({ messages, hasMore });
  } catch (err) {
    handle(err, res, next);
  }
};

// POST /api/doubts/:courseId/messages?student=<id>   body: { text }   (REST fallback)
export const send = async (req, res, next) => {
  try {
    const { message } = await sendMessage(req.user, req.params.courseId, req.query.student, req.body?.text);
    res.status(201).json({ message });
  } catch (err) {
    handle(err, res, next);
  }
};

// POST /api/doubts/:courseId/read?student=<id>
export const read = async (req, res, next) => {
  try {
    await markRead(req.user, req.params.courseId, req.query.student);
    res.json({ message: 'Marked as read' });
  } catch (err) {
    handle(err, res, next);
  }
};
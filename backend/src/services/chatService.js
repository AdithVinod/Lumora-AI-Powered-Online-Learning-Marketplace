import mongoose from 'mongoose';
import Enrollment from '../models/Enrollment.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

export const MAX_TEXT = 2000;

export class ChatError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const isId = (v) => mongoose.isObjectIdOrHexString(v);

// Accounts can hold several roles (roles: ['student', 'tutor']), so the side of
// the conversation comes from the enrollment, not from the account:
//  - no student given (or it is me): I am the student, enrolled in this course
//  - a student given: I am that course's tutor and the student is enrolled with me
// Used by REST and by the socket handlers, so the rule lives in one place.
export const resolveChat = async (user, courseId, studentId) => {
  if (!isId(courseId)) throw new ChatError(404, 'Course not found');

  const asStudent = !studentId || String(studentId) === String(user._id);
  let enrollment;
  if (asStudent) {
    enrollment = await Enrollment.findOne({ course: courseId, student: user._id });
  } else {
    if (!isId(studentId)) throw new ChatError(400, 'Choose a student');
    enrollment = await Enrollment.findOne({ course: courseId, student: studentId, tutor: user._id });
  }
  if (!enrollment) throw new ChatError(403, 'You cannot chat about this course');
  if (enrollment.student.equals(enrollment.tutor)) {
    throw new ChatError(403, 'You cannot chat with yourself');
  }
  return {
    course: enrollment.course,
    student: enrollment.student,
    tutor: enrollment.tutor,
    side: asStudent ? 'student' : 'tutor',
  };
};

export const cleanText = (raw) => {
  const text = String(raw ?? '').trim();
  if (!text) throw new ChatError(400, 'Write a message first');
  if (text.length > MAX_TEXT) throw new ChatError(400, `Messages can be at most ${MAX_TEXT} characters`);
  return text;
};

export const sendMessage = async (user, courseId, studentId, rawText) => {
  const text = cleanText(rawText);
  const chat = await resolveChat(user, courseId, studentId);
  const fromStudent = chat.side === 'student';

  // Create the conversation on the first message; bump the other side's unread counter
  const conversation = await Conversation.findOneAndUpdate(
    { course: chat.course, student: chat.student },
    {
      $setOnInsert: { tutor: chat.tutor },
      $set: { lastMessage: { text: text.slice(0, 120), sender: user._id, at: new Date() } },
      $inc: fromStudent ? { unreadForTutor: 1 } : { unreadForStudent: 1 },
    },
    { upsert: true, returnDocument: 'after' }
  );
  const message = await Message.create({ conversation: conversation._id, sender: user._id, text });
  return { message, conversation, chat };
};

export const getMessages = async (user, courseId, studentId, { before, limit = 30 } = {}) => {
  const chat = await resolveChat(user, courseId, studentId);
  const conversation = await Conversation.findOne({ course: chat.course, student: chat.student }).lean();
  if (!conversation) return { conversation: null, messages: [], hasMore: false, chat };

  const size = Math.min(Math.max(parseInt(limit) || 30, 1), 100);
  const filter = { conversation: conversation._id };
  if (isId(before)) filter._id = { $lt: before };

  const rows = await Message.find(filter)
    .sort({ _id: -1 })
    .limit(size + 1)
    .lean();
  const hasMore = rows.length > size;
  return { conversation, messages: rows.slice(0, size).reverse(), hasMore, chat };
};

export const markRead = async (user, courseId, studentId) => {
  const chat = await resolveChat(user, courseId, studentId);
  const field = chat.side === 'student' ? 'unreadForStudent' : 'unreadForTutor';
  const conversation = await Conversation.findOneAndUpdate(
    { course: chat.course, student: chat.student },
    { [field]: 0 },
    { returnDocument: 'after' }
  );
  return { conversation, chat };
};
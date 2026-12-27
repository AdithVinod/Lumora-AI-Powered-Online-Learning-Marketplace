import mongoose from 'mongoose';

// One conversation per (course, student). The tutor is the course's tutor.
const conversationSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lastMessage: {
      text: { type: String, default: '' },
      sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      at: Date,
    },
    // Messages the other side has not read yet
    unreadForStudent: { type: Number, default: 0 },
    unreadForTutor: { type: Number, default: 0 },
  },
  { timestamps: true }
);

conversationSchema.index({ course: 1, student: 1 }, { unique: true });
conversationSchema.index({ student: 1, 'lastMessage.at': -1 });
conversationSchema.index({ tutor: 1, 'lastMessage.at': -1 });

export default mongoose.model('Conversation', conversationSchema);
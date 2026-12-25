import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 500 },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true },
    explanation: { type: String, trim: true, default: '', maxlength: 500 },
  },
  { _id: true }
);

const quizSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    tutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, trim: true, default: 'Final quiz', maxlength: 120 },
    passPercent: { type: Number, default: 60, min: 1, max: 100 },
    questions: { type: [questionSchema], default: [] },
    published: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// One quiz per course
quizSchema.index({ course: 1 }, { unique: true });

export default mongoose.model('Quiz', quizSchema);
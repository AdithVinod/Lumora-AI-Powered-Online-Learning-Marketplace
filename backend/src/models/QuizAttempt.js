import mongoose from 'mongoose';

// One row per submit, so students can retake and we can show their best score
const attemptSchema = new mongoose.Schema(
  {
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    answers: { type: [Number], default: [] }, // chosen option per question, -1 = skipped
    score: { type: Number, required: true }, // correct answers
    total: { type: Number, required: true },
    percent: { type: Number, required: true },
    passed: { type: Boolean, required: true },
  },
  { timestamps: true }
);

attemptSchema.index({ student: 1, course: 1, createdAt: -1 });
attemptSchema.index({ tutor: 1, course: 1 });

export default mongoose.model('QuizAttempt', attemptSchema);
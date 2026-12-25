import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: {
      type: Number,
      required: [true, 'Please choose a rating'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
      validate: { validator: Number.isInteger, message: 'Rating must be a whole number' },
    },
    comment: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Review cannot exceed 1000 characters'],
    },
    reply: {
      text: { type: String, trim: true, default: '', maxlength: [1000, 'Reply cannot exceed 1000 characters'] },
      repliedAt: Date,
    },
  },
  { timestamps: true }
);

// One review per student per course
reviewSchema.index({ course: 1, student: 1 }, { unique: true });
reviewSchema.index({ course: 1, createdAt: -1 });
reviewSchema.index({ tutor: 1, createdAt: -1 });

export default mongoose.model('Review', reviewSchema);
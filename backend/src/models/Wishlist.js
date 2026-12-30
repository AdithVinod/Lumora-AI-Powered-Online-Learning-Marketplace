import mongoose from 'mongoose';

const wishlistSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  },
  { timestamps: true }
);

// One entry per student and course, even if the button is clicked twice
wishlistSchema.index({ student: 1, course: 1 }, { unique: true });

export default mongoose.model('Wishlist', wishlistSchema);
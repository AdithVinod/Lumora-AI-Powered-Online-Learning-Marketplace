import mongoose from 'mongoose';

const sectionSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    title: {
      type: String,
      trim: true,
      required: [true, 'Module title is required'],
      maxlength: [100, 'Module title cannot exceed 100 characters'],
    },
    order: { type: Number, required: true },
  },
  { timestamps: true }
);

sectionSchema.index({ course: 1, order: 1 });

export default mongoose.model('Section', sectionSchema);
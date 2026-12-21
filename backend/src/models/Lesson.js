import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    publicId: { type: String, default: '' },
    version: Number,
  },
  { _id: true }
);

const lessonSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
    title: {
      type: String,
      trim: true,
      required: [true, 'Lesson title is required'],
      maxlength: [100, 'Lesson title cannot exceed 100 characters'],
    },
    order: { type: Number, required: true },
    summary: { type: String, trim: true, default: '', maxlength: 1000 },
    video: {
      publicId: { type: String, default: '' },
      version: Number,
      format: { type: String, default: '' },
      duration: { type: Number, default: 0 }, // seconds
    },
    resources: [fileSchema], // downloadable PDFs
    notes: { type: String, default: '', maxlength: 10000 },
    assignment: { type: String, default: '', maxlength: 5000 },
    isPreview: { type: Boolean, default: false },
  },
  { timestamps: true }
);

lessonSchema.index({ section: 1, order: 1 });

export default mongoose.model('Lesson', lessonSchema);
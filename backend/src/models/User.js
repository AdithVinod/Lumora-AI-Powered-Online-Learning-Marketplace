import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      select: false, // never returned by queries unless explicitly requested
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true, // allows many users with no googleId
    },
    roles: {
      type: [String],
      enum: ['student', 'tutor', 'admin'],
      default: ['student'],
    },
    status: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
    },
    avatar: { type: String, default: '' },
    avatarPublicId: { type: String, default: '' },
    phone: { type: String, default: '' },
    headline: { type: String, default: '', trim: true, maxlength: [100, 'Headline cannot exceed 100 characters'] },
    bio: { type: String, default: '', trim: true, maxlength: [500, 'Bio cannot exceed 500 characters'] },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    refreshTokenHash: { type: String, select: false, index: true },
    refreshTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

// Hash the password only when it is new or has been changed
userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Compare a plain-text password with the stored hash
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9]{3,20}$/, 'Code must be 3 to 20 letters or numbers'],
    },
    description: { type: String, required: [true, 'Description is required'], trim: true, maxlength: 150 },
    type: { type: String, enum: ['percent', 'flat'], required: [true, 'Type is required'] },
    value: { type: Number, required: [true, 'Value is required'], min: [1, 'Value must be at least 1'] },
    maxDiscount: { type: Number, default: 0, min: 0 }, // 0 = no cap
    minPrice: { type: Number, default: 0, min: 0 },
    startsAt: { type: Date, required: [true, 'Start date is required'] },
    endsAt: { type: Date, required: [true, 'End date is required'] },
    firstPurchaseOnly: { type: Boolean, default: false },
    usageLimit: { type: Number, default: 0, min: 0 }, // 0 = unlimited
    perUserLimit: { type: Number, default: 1, min: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

couponSchema.pre('validate', function () {
  if (this.type === 'percent' && this.value > 100) {
    this.invalidate('value', 'Percentage cannot exceed 100');
  }
  if (this.startsAt && this.endsAt && this.endsAt <= this.startsAt) {
    this.invalidate('endsAt', 'End date must be after the start date');
  }
});

export default mongoose.model('Coupon', couponSchema);
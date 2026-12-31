import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon', default: null, index: true },
    price: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['created', 'paid', 'failed'], default: 'created' },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: String,
    paidAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);
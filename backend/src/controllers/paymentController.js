import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Razorpay from 'razorpay';
import Coupon from '../models/Coupon.js';
import Enrollment from '../models/Enrollment.js';
import Payment from '../models/Payment.js';
import { evaluateCoupon } from '../utils/couponRules.js';
import { buyableCourse } from './couponController.js';

let client;
const razorpay = () =>
  (client ??= new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  }));

// Safe to run twice: the upsert never creates a second enrollment
const enroll = (studentId, course) =>
  Enrollment.updateOne(
    { student: studentId, course: course._id },
    { $setOnInsert: { tutor: course.tutor } },
    { upsert: true }
  );

export const createOrder = async (req, res, next) => {
  try {
    const { courseId, code } = req.body ?? {};
    const course = await buyableCourse(courseId, req.user._id);
    if (!course) return res.status(404).json({ message: 'Course not available for purchase' });

    let coupon = null;
    let discount = 0;
    if (typeof code === 'string' && code.trim()) {
      coupon = await Coupon.findOne({ code: code.trim().toUpperCase() });
      const result = await evaluateCoupon(coupon, req.user._id, course.price);
      if (!result.ok) return res.status(400).json({ message: result.reason });
      discount = result.discount;
    }

    const amount = course.price - discount;
    const payment = new Payment({
      student: req.user._id,
      course: course._id,
      coupon: coupon?._id ?? null,
      price: course.price,
      discount,
      amount,
    });

    // Razorpay cannot charge below ₹1, so a full discount enrolls directly
    if (amount < 1) {
      payment.set({ amount: 0, status: 'paid', paidAt: new Date() });
      await payment.save();
      await enroll(req.user._id, course);
      return res.json({ free: true, paymentId: payment._id });
    }

    const order = await razorpay().orders.create({
      amount: Math.round(amount * 100), // paise
      currency: 'INR',
      receipt: String(payment._id),
    });
    payment.razorpayOrderId = order.id;
    await payment.save();

    res.status(201).json({
      keyId: process.env.RAZORPAY_KEY_ID, // public key only, never the secret
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      courseTitle: course.title,
    });
  } catch (err) {
    next(err);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id: orderId, razorpay_payment_id: rzpPaymentId, razorpay_signature: signature } = req.body ?? {};
    if (![orderId, rzpPaymentId, signature].every((v) => typeof v === 'string' && v)) {
      return res.status(400).json({ message: 'Payment details are missing' });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${rzpPaymentId}`)
      .digest('hex');
    const valid =
      signature.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    if (!valid) return res.status(400).json({ message: 'Payment verification failed' });

    const payment = await Payment.findOne({ razorpayOrderId: orderId, student: req.user._id }).populate('course', 'tutor');
    if (!payment) return res.status(404).json({ message: 'Order not found' });

    if (payment.status !== 'paid') {
      payment.set({ status: 'paid', razorpayPaymentId: rzpPaymentId, paidAt: new Date() });
      await payment.save();
    }
    await enroll(req.user._id, payment.course);
    res.json({ paymentId: payment._id });
  } catch (err) {
    next(err);
  }
};

const withCourse = { path: 'course', select: 'title thumbnail tutor', populate: { path: 'tutor', select: 'name' } };

export const listPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ student: req.user._id, status: 'paid' })
      .sort({ paidAt: -1 })
      .populate(withCourse);
    res.json({ payments });
  } catch (err) {
    next(err);
  }
};

export const getPayment = async (req, res, next) => {
  try {
    const payment =
      mongoose.isValidObjectId(req.params.id) &&
      (await Payment.findOne({ _id: req.params.id, student: req.user._id, status: 'paid' })
        .populate(withCourse)
        .populate('coupon', 'code'));
    if (!payment) return res.status(404).json({ message: 'Receipt not found' });
    res.json({ payment });
  } catch (err) {
    next(err);
  }
};
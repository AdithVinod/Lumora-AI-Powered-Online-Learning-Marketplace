import mongoose from 'mongoose';
import Coupon from '../models/Coupon.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Payment from '../models/Payment.js';
import { evaluateCoupon } from '../utils/couponRules.js';

const FIELDS = ['code', 'description', 'type', 'value', 'maxDiscount', 'minPrice',
  'startsAt', 'endsAt', 'firstPurchaseOnly', 'usageLimit', 'perUserLimit', 'isActive'];

const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const handleError = (err, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors)[0].message });
  }
  if (err.code === 11000) return res.status(409).json({ message: 'This code already exists' });
  next(err);
};

export const listCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    const usage = await Payment.aggregate([
      { $match: { status: 'paid', coupon: { $ne: null } } },
      { $group: { _id: '$coupon', count: { $sum: 1 } } },
    ]);
    const used = new Map(usage.map((u) => [String(u._id), u.count]));
    res.json({ coupons: coupons.map((c) => ({ ...c, used: used.get(String(c._id)) ?? 0 })) });
  } catch (err) {
    next(err);
  }
};

export const createCoupon = async (req, res, next) => {
  try {
    res.status(201).json({ coupon: await Coupon.create(pick(req.body)) });
  } catch (err) {
    handleError(err, res, next);
  }
};

export const updateCoupon = async (req, res, next) => {
  try {
    const coupon = mongoose.isValidObjectId(req.params.id) && (await Coupon.findById(req.params.id));
    if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
    coupon.set(pick(req.body));
    await coupon.save();
    res.json({ coupon });
  } catch (err) {
    handleError(err, res, next);
  }
};

export const deleteCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Coupon not found' });
    // A used coupon is kept so payment history stays correct
    if (await Payment.exists({ coupon: id })) {
      return res.status(409).json({ message: 'This coupon has been used. Deactivate it instead.' });
    }
    const gone = await Coupon.findByIdAndDelete(id);
    if (!gone) return res.status(404).json({ message: 'Coupon not found' });
    res.json({ message: 'Coupon deleted' });
  } catch (err) {
    next(err);
  }
};

// A course this student can actually buy, or null
export const buyableCourse = async (courseId, studentId) => {
  if (!mongoose.isValidObjectId(courseId)) return null;
  const course = await Course.findOne({ _id: courseId, status: 'approved', price: { $gt: 0 } });
  if (!course || (await Enrollment.exists({ course: courseId, student: studentId }))) return null;
  return course;
};

export const availableCoupons = async (req, res, next) => {
  try {
    const course = await buyableCourse(req.params.courseId, req.user._id);
    if (!course) return res.status(404).json({ message: 'Course not available for purchase' });

    const now = new Date();
    const coupons = await Coupon.find({ isActive: true, startsAt: { $lte: now }, endsAt: { $gte: now } });
    const results = await Promise.all(
      coupons.map(async (c) => ({
        code: c.code,
        description: c.description,
        ...(await evaluateCoupon(c, req.user._id, course.price)),
      }))
    );
    res.json({ coupons: results.filter((r) => r.ok).sort((a, b) => b.discount - a.discount) });
  } catch (err) {
    next(err);
  }
};

export const applyCoupon = async (req, res, next) => {
  try {
    const { courseId, code } = req.body ?? {};
    if (typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ message: 'Enter a coupon code' });
    }
    const course = await buyableCourse(courseId, req.user._id);
    if (!course) return res.status(404).json({ message: 'Course not available for purchase' });

    const coupon = await Coupon.findOne({ code: code.trim().toUpperCase() });
    const result = await evaluateCoupon(coupon, req.user._id, course.price);
    if (!result.ok) return res.status(400).json({ message: result.reason });

    res.json({ code: coupon.code, price: course.price, discount: result.discount, finalAmount: result.finalAmount });
  } catch (err) {
    next(err);
  }
};
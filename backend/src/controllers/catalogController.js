import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Category from '../models/Category.js';
import Enrollment from '../models/Enrollment.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getCatalogCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true })
      .select('name image')
      .sort({ name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

export const getCatalog = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 8, 1), 50);
    const search = String(req.query.search ?? '').trim();
    const { category } = req.query;

    // Courses in a hidden category are not shown
    const activeIds = await Category.find({ isActive: true }).distinct('_id');

    const filter = { status: 'approved', category: { $in: activeIds } };
    if (mongoose.isObjectIdOrHexString(category)) filter.$and = [{ category }];
    if (search) filter.title = new RegExp(escapeRegex(search), 'i');

    const [courses, total] = await Promise.all([
      Course.find(filter)
        .select('title description price category tutor thumbnail reviewedAt')
        .populate('category', 'name')
        .populate('tutor', 'name avatar')
        .sort({ reviewedAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Course.countDocuments(filter),
    ]);

    // Mark the courses this user already owns, so the card can say "Continue"
    const mine = await Enrollment.find({
      student: req.user._id,
      course: { $in: courses.map((c) => c._id) },
    }).distinct('course');
    const enrolledIds = new Set(mine.map(String));

    res.json({
      courses: courses.map((c) => ({ ...c, enrolled: enrolledIds.has(String(c._id)) })),
      total,
      page,
      hasMore: page * limit < total,
    });
  } catch (err) {
    next(err);
  }
};
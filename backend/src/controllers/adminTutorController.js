import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';

const STATUSES = ['active', 'suspended'];
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const TUTOR_FIELDS = 'name email roles status avatar categories createdAt';

export const getTutors = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 5, 1), 50);
    const search = String(req.query.search ?? '').trim();
    const { status, category } = req.query;

    const filter = { roles: 'tutor' };
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }
    if (STATUSES.includes(status)) filter.status = status;
    if (mongoose.isObjectIdOrHexString(category)) filter.categories = category;

    const [tutors, total] = await Promise.all([
      User.find(filter)
        .select(TUTOR_FIELDS)
        .populate('categories', 'name')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({ tutors, total, page, hasMore: page * limit < total });
  } catch (err) {
    next(err);
  }
};

export const setTutorCategories = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { categories } = req.body ?? {};

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({ message: 'Invalid tutor id' });
    }
    if (
      !Array.isArray(categories) ||
      !categories.every((c) => mongoose.isObjectIdOrHexString(c))
    ) {
      return res.status(400).json({ message: 'categories must be a list of valid ids' });
    }

    const ids = [...new Set(categories.map(String))]; // remove duplicates

    const found = await Category.countDocuments({ _id: { $in: ids } });
    if (found !== ids.length) {
      return res.status(400).json({ message: 'One or more categories do not exist' });
    }

    const tutor = await User.findOneAndUpdate(
      { _id: id, roles: 'tutor' },
      { categories: ids },
      { returnDocument: 'after' }
    )
      .select(TUTOR_FIELDS)
      .populate('categories', 'name');

    if (!tutor) return res.status(404).json({ message: 'Tutor not found' });

    res.json({ tutor });
  } catch (err) {
    next(err);
  }
};
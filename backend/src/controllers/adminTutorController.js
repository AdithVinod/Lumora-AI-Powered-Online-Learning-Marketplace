import User from '../models/User.js';

const STATUSES = ['active', 'suspended'];
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const TUTOR_FIELDS = 'name email roles status avatar createdAt';

export const getTutors = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 5, 1), 50);
    const search = String(req.query.search ?? '').trim();
    const { status } = req.query;

    const filter = { roles: 'tutor' };
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }
    if (STATUSES.includes(status)) filter.status = status;

    const [tutors, total] = await Promise.all([
      User.find(filter)
        .select(TUTOR_FIELDS)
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
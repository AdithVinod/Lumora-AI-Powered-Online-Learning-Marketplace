import mongoose from 'mongoose';
import Course from '../models/Course.js';

const REVIEWABLE = ['pending', 'approved', 'rejected']; // admins never see drafts
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isId = (v) => mongoose.isObjectIdOrHexString(v);

const withDetails = (query) =>
  query.populate('category', 'name').populate('tutor', 'name email avatar');

const sendError = (res, error) => {
  console.error(error);
  res.status(500).json({ message: 'Something went wrong' });
};

export const getCourseStats = async (req, res) => {
  try {
    const rows = await Course.aggregate([
      { $match: { status: { $in: REVIEWABLE } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const stats = { pending: 0, approved: 0, rejected: 0 };
    rows.forEach((r) => {
      stats[r._id] = r.count;
    });
    res.json({ stats });
  } catch (error) {
    sendError(res, error);
  }
};

export const getCourses = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 5, 1), 50);
    const search = String(req.query.search ?? '').trim();
    const { status, category, tutor } = req.query;

    const filter = { status: { $in: REVIEWABLE } };
    if (REVIEWABLE.includes(status)) filter.status = status;
    if (isId(category)) filter.category = category;
    if (isId(tutor)) filter.tutor = tutor;
    if (search) filter.title = new RegExp(escapeRegex(search), 'i');

    // The approval queue is first come, first served; everything else newest first
    const sort =
      status === 'pending' ? { submittedAt: 1, _id: 1 } : { updatedAt: -1, _id: -1 };

    const [courses, total] = await Promise.all([
      withDetails(Course.find(filter)).sort(sort).skip((page - 1) * limit).limit(limit),
      Course.countDocuments(filter),
    ]);

    res.json({ courses, total, page, hasMore: page * limit < total });
  } catch (error) {
    sendError(res, error);
  }
};

export const getCourse = async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'Invalid course id' });

    const course = await withDetails(
      Course.findOne({ _id: req.params.id, status: { $in: REVIEWABLE } })
    );
    if (!course) return res.status(404).json({ message: 'Course not found' });

    res.json({ course });
  } catch (error) {
    sendError(res, error);
  }
};

// Used by approve and reject: only a pending course may be reviewed
const review = async (req, res, changes) => {
  const { id } = req.params;
  if (!isId(id)) return res.status(400).json({ message: 'Invalid course id' });

  const course = await withDetails(
    Course.findOneAndUpdate(
      { _id: id, status: 'pending' }, // the check and the update are one operation
      { ...changes, reviewedAt: new Date(), reviewedBy: req.user._id },
      { returnDocument: 'after' }
    )
  );

  if (!course) {
    const exists = await Course.exists({ _id: id, status: { $in: REVIEWABLE } });
    return exists
      ? res.status(409).json({ message: 'Only pending courses can be reviewed' })
      : res.status(404).json({ message: 'Course not found' });
  }
  res.json({ course });
};

export const approveCourse = async (req, res) => {
  try {
    await review(req, res, { status: 'approved', rejectionReason: '' });
  } catch (error) {
    sendError(res, error);
  }
};

export const rejectCourse = async (req, res) => {
  try {
    const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';
    if (reason.length < 5) {
      return res.status(400).json({ message: 'Please give a reason (at least 5 characters)' });
    }
    if (reason.length > 500) {
      return res.status(400).json({ message: 'Reason cannot exceed 500 characters' });
    }
    await review(req, res, { status: 'rejected', rejectionReason: reason });
  } catch (error) {
    sendError(res, error);
  }
};
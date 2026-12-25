import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Review from '../models/Review.js';
import Enrollment from '../models/Enrollment.js';

const isId = (v) => mongoose.isObjectIdOrHexString(v);
const fail = (res, code, message) => res.status(code).json({ message });
const oid = (v) => new mongoose.Types.ObjectId(String(v));

// Average and star counts for any filter (one course, or all of a tutor's)
const summarize = async (match) => {
  const rows = await Review.aggregate([
    { $match: match },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
  ]);
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let count = 0;
  let sum = 0;
  rows.forEach((r) => {
    distribution[r._id] = r.count;
    count += r.count;
    sum += r._id * r.count;
  });
  return { average: count ? Math.round((sum / count) * 10) / 10 : 0, count, distribution };
};

// Keeps the numbers shown on course cards in step with the reviews
const refreshCourseRating = async (courseId) => {
  const { average, count } = await summarize({ course: oid(courseId) });
  await Course.updateOne(
    { _id: courseId },
    { ratingAverage: average, ratingCount: count },
    { timestamps: false }
  );
};

const handle = (err, res, next) => {
  if (err.name === 'ValidationError') return fail(res, 400, Object.values(err.errors)[0].message);
  if (err.code === 11000) return fail(res, 409, 'You have already reviewed this course');
  next(err);
};

// ---- Anyone logged in: read a course's reviews ----
export const getCourseReviews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const exists = isId(id) && (await Course.exists({ _id: id, status: 'approved' }));
    if (!exists) return fail(res, 404, 'Course not found');

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 5, 1), 20);

    const [reviews, total, summary, mine] = await Promise.all([
      Review.find({ course: id })
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('rating comment reply createdAt student')
        .populate('student', 'name avatar')
        .lean(),
      Review.countDocuments({ course: id }),
      summarize({ course: oid(id) }),
      Review.findOne({ course: id, student: req.user._id }).select('rating comment').lean(),
    ]);

    res.json({ reviews, total, page, hasMore: page * limit < total, summary, mine });
  } catch (err) {
    next(err);
  }
};

// ---- Student: write, change or delete my review ----
export const saveMyReview = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const enrollment = isId(courseId)
      ? await Enrollment.findOne({ student: req.user._id, course: courseId })
      : null;
    if (!enrollment) return fail(res, 403, 'Enroll in this course to review it');

    const { rating, comment } = req.body ?? {};
    const review = await Review.findOneAndUpdate(
      { course: courseId, student: req.user._id },
      {
        rating: Number(rating),
        comment: typeof comment === 'string' ? comment : '',
        $setOnInsert: { tutor: enrollment.tutor },
      },
      { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
    );
    await refreshCourseRating(courseId);
    res.json({ review: { rating: review.rating, comment: review.comment } });
  } catch (err) {
    handle(err, res, next);
  }
};

export const deleteMyReview = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const removed = isId(courseId)
      ? await Review.findOneAndDelete({ course: courseId, student: req.user._id })
      : null;
    if (!removed) return fail(res, 404, 'Review not found');
    await refreshCourseRating(courseId);
    res.json({ message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
};

// ---- Tutor: see reviews on my courses and reply ----
export const getTutorReviews = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    const filter = { tutor: req.user._id };
    if (isId(req.query.course)) filter.course = req.query.course;

    const [reviews, total, summary, courses] = await Promise.all([
      Review.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('student', 'name avatar')
        .populate('course', 'title')
        .lean(),
      Review.countDocuments(filter),
      summarize({ ...filter, tutor: req.user._id, ...(filter.course && { course: oid(filter.course) }) }),
      Course.find({ tutor: req.user._id, status: 'approved' }).select('title').sort({ title: 1 }).lean(),
    ]);

    res.json({ reviews, total, page, hasMore: page * limit < total, summary, courses });
  } catch (err) {
    next(err);
  }
};

export const replyToReview = async (req, res, next) => {
  try {
    const text = String(req.body?.text ?? '').trim();
    if (!text) return fail(res, 400, 'Write a reply first');

    // Matching on tutor means a tutor can only reply to reviews of their own courses
    const review = isId(req.params.reviewId)
      ? await Review.findOne({ _id: req.params.reviewId, tutor: req.user._id })
      : null;
    if (!review) return fail(res, 404, 'Review not found');

    review.reply = { text, repliedAt: new Date() };
    await review.save();
    res.json({ reply: review.reply });
  } catch (err) {
    handle(err, res, next);
  }
};
import mongoose from 'mongoose';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import Enrollment from '../models/Enrollment.js';
import QuizAttempt from '../models/QuizAttempt.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getMyStudents = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const search = String(req.query.search ?? '').trim();
    const { course } = req.query;

    // Only this tutor's enrollments, whatever the client sends
    const filter = { tutor: req.user._id };
    if (mongoose.isObjectIdOrHexString(course)) filter.course = course;
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.student = {
        $in: await User.find({ $or: [{ name: rx }, { email: rx }] }).distinct('_id'),
      };
    }

    const [rows, total, courses] = await Promise.all([
      Enrollment.find(filter)
        .sort({ lastActiveAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('student', 'name email avatar')
        .populate('course', 'title')
        .lean(),
      Enrollment.countDocuments(filter),
      Course.find({ tutor: req.user._id, status: 'approved' }).select('title').sort({ title: 1 }).lean(),
    ]);

    const live = rows.filter((r) => r.student && r.course);
    const totals = await Lesson.aggregate([
      { $match: { course: { $in: live.map((r) => r.course._id) } } },
      { $group: { _id: '$course', total: { $sum: 1 } } },
    ]);
    const totalOf = new Map(totals.map((t) => [String(t._id), t.total]));

    // Average quiz score per (student, course) for the rows on this page
    const quizRows = await QuizAttempt.aggregate([
      {
        $match: {
          tutor: req.user._id,
          student: { $in: live.map((r) => r.student._id) },
          course: { $in: live.map((r) => r.course._id) },
        },
      },
      { $group: { _id: { s: '$student', c: '$course' }, avg: { $avg: '$percent' }, attempts: { $sum: 1 } } },
    ]);
    const quizOf = new Map(quizRows.map((q) => [`${q._id.s}:${q._id.c}`, q]));

    res.json({
      students: live.map((r) => {
        const lessons = totalOf.get(String(r.course._id)) ?? 0;
        const quiz = quizOf.get(`${r.student._id}:${r.course._id}`);
        return {
          _id: r._id,
          student: r.student,
          course: r.course,
          enrolledAt: r.createdAt,
          lastActiveAt: r.lastActiveAt,
          completedAt: r.completedAt ?? null,
          quizAverage: quiz ? Math.round(quiz.avg) : null,
          quizAttempts: quiz ? quiz.attempts : 0,
          percent: lessons ? Math.min(100, Math.round((r.completedLessons.length / lessons) * 100)) : 0,
        };
      }),
      courses,
      total,
      page,
      hasMore: page * limit < total,
    });
  } catch (err) {
    next(err);
  }
};
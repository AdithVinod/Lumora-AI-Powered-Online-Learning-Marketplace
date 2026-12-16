import User from '../models/User.js';
import Course from '../models/Course.js';

const REVIEWABLE = ['pending', 'approved', 'rejected'];

export const getDashboard = async (req, res, next) => {
  try {
    // The last 6 calendar months, counted in UTC, oldest first
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1));
      return {
        key: `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}`,
        label: d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
        start: d,
      };
    });

    const [totalUsers, tutors, students, courseRows, signupRows, categoryRows, pendingCourses] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ roles: 'tutor' }),
        User.countDocuments({ roles: 'student' }),
        Course.aggregate([
          { $match: { status: { $in: REVIEWABLE } } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        User.aggregate([
          { $match: { createdAt: { $gte: months[0].start } } },
          {
            $group: {
              _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } },
              count: { $sum: 1 },
            },
          },
        ]),
        Course.aggregate([
          { $match: { status: 'approved' } },
          { $group: { _id: '$category', count: { $sum: 1 } } },
          {
            $lookup: {
              from: 'categories',
              localField: '_id',
              foreignField: '_id',
              as: 'category',
            },
          },
          { $unwind: '$category' },
          { $project: { _id: 0, name: '$category.name', count: 1 } },
          { $sort: { count: -1 } },
        ]),
        Course.find({ status: 'pending' })
          .sort({ submittedAt: 1 })
          .limit(5)
          .populate('category', 'name')
          .populate('tutor', 'name'),
      ]);

    const courses = { pending: 0, approved: 0, rejected: 0 };
    courseRows.forEach((r) => {
      courses[r._id] = r.count;
    });

    // Months with no signups still appear, as 0
    const counts = Object.fromEntries(signupRows.map((r) => [`${r._id.y}-${r._id.m}`, r.count]));
    const signups = months.map((m) => ({ month: m.label, users: counts[m.key] ?? 0 }));

    res.json({
      users: { total: totalUsers, students, tutors },
      courses,
      signups,
      categories: categoryRows,
      pendingCourses,
    });
  } catch (err) {
    next(err);
  }
};
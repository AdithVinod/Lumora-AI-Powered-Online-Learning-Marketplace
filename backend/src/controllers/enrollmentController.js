import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Category from '../models/Category.js';
import Lesson from '../models/Lesson.js';
import Enrollment from '../models/Enrollment.js';

export const enroll = async (req, res, next) => {
  try {
    const { courseId } = req.body ?? {};
    if (!mongoose.isObjectIdOrHexString(courseId)) {
      return res.status(400).json({ message: 'Invalid course' });
    }

    const course = await Course.findOne({ _id: courseId, status: 'approved' });
    const visible = course && (await Category.exists({ _id: course.category, isActive: true }));
    if (!visible) return res.status(404).json({ message: 'Course not found' });

    if (course.tutor.equals(req.user._id)) {
      return res.status(400).json({ message: 'You cannot enroll in your own course' });
    }

     // Paid courses can only be enrolled through checkout
    if (course.price > 0) {
      return res.status(402).json({ message: 'This course requires payment' });
    }


    // The unique (student, course) index rejects a second enrollment, even from a double click
    try {
      const enrollment = await Enrollment.create({
        student: req.user._id,
        course: course._id,
        tutor: course.tutor,
      });
      res.status(201).json({ enrollment });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ message: 'You are already enrolled in this course' });
      }
      throw err;
    }
  } catch (err) {
    next(err);
  }
};

export const getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .sort({ lastActiveAt: -1, _id: -1 })
      .populate({
        path: 'course',
        select: 'title thumbnail category tutor',
        populate: [
          { path: 'category', select: 'name' },
          { path: 'tutor', select: 'name' },
        ],
      })
      .lean();

    // A deleted course leaves a dangling enrollment, so skip those
    const live = enrollments.filter((e) => e.course);
    const totals = await Lesson.aggregate([
      { $match: { course: { $in: live.map((e) => e.course._id) } } },
      { $group: { _id: '$course', total: { $sum: 1 } } },
    ]);
    const totalOf = new Map(totals.map((t) => [String(t._id), t.total]));

    res.json({
      enrollments: live.map(({ completedLessons, ...e }) => {
        const total = totalOf.get(String(e.course._id)) ?? 0;
        return {
          ...e,
          totalLessons: total,
          completedCount: completedLessons.length,
          percent: total ? Math.min(100, Math.round((completedLessons.length / total) * 100)) : 0,
        };
      }),
    });
  } catch (err) {
    next(err);
  }
};
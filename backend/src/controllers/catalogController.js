import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Category from '../models/Category.js';
import Section from '../models/Section.js';
import Lesson from '../models/Lesson.js';
import Enrollment from '../models/Enrollment.js';
import { signedUrl } from '../utils/cloudinaryMedia.js';
import Wishlist from '../models/Wishlist.js';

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
        .select('title description price category tutor thumbnail reviewedAt ratingAverage ratingCount')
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

    const saved = await Wishlist.find({
      student: req.user._id,
      course: { $in: courses.map((c) => c._id) },
    }).distinct("course");

const savedIds = new Set(saved.map(String));

    res.json({
      courses: courses.map((c) => ({...c, enrolled: enrolledIds.has(String(c._id)), wishlisted: savedIds.has(String(c._id)),})),
      total,
      page,
      hasMore: page * limit < total,
    });
  } catch (err) {
    next(err);
  }
};

// An approved course in an active category, or null
const findVisibleCourse = async (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return null;
  const course = await Course.findOne({ _id: id, status: 'approved' })
    .select('title description price category tutor thumbnail reviewedAt ratingAverage ratingCount')
    .populate('category', 'name isActive')
    .populate('tutor', 'name avatar')
    .lean();
  return course?.category?.isActive ? course : null;
};

export const getCourseDetail = async (req, res, next) => {
  try {
    const course = await findVisibleCourse(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const [sections, lessons, students, enrolled] = await Promise.all([
      Section.find({ course: course._id }).sort({ order: 1 }).lean(),
      Lesson.find({ course: course._id })
        .sort({ order: 1 })
        .select('section title video.duration video.publicId resources isPreview')
        .lean(),
      Enrollment.countDocuments({ course: course._id }),
      Enrollment.exists({ course: course._id, student: req.user._id }),
    ]);

    const wishlisted = await Wishlist.exists({ student: req.user._id, course: course._id });

    res.json({
      course: { ...course, category: { _id: course.category._id, name: course.category.name } },
      enrolled: Boolean(enrolled),
      wishlisted: Boolean(wishlisted),
      stats: {
        students,
        sections: sections.length,
        lessons: lessons.length,
        pdfs: lessons.reduce((n, l) => n + l.resources.length, 0),
        seconds: lessons.reduce((n, l) => n + (l.video?.duration ?? 0), 0),
      },
      // Titles only. Video links are never sent here.
      sections: sections.map((s) => ({
        _id: s._id,
        title: s.title,
        lessons: lessons
          .filter((l) => l.section.equals(s._id))
          .map((l) => ({
            _id: l._id,
            title: l.title,
            duration: l.video?.duration ?? 0,
            // Only lessons that have a video can be previewed
            preview: l.isPreview && Boolean(l.video?.publicId),
          })),
      })),
    });
  } catch (err) {
    next(err);
  }
};

// Signed video link for a lesson the tutor marked as a free preview
export const getPreviewLesson = async (req, res, next) => {
  try {
    const course = await findVisibleCourse(req.params.id);
    const { lessonId } = req.params;
    const lesson =
      course && mongoose.isObjectIdOrHexString(lessonId)
        ? await Lesson.findOne({ _id: lessonId, course: course._id, isPreview: true })
        : null;
    if (!lesson?.video?.publicId) return res.status(404).json({ message: 'Preview not available' });

    res.json({ title: lesson.title, url: signedUrl(lesson.video, 'video') });
  } catch (err) {
    next(err);
  }
};
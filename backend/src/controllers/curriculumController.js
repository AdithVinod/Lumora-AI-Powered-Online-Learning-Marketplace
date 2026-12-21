import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Section from '../models/Section.js';
import Lesson from '../models/Lesson.js';
import { deleteLessonFiles } from '../utils/cloudinaryMedia.js';

const isId = (v) => mongoose.isObjectIdOrHexString(v);
export const fail = (res, code, message) => res.status(code).json({ message });

// The logged-in tutor's own course, or null
const ownCourse = (req, courseId) =>
  isId(courseId) ? Course.findOne({ _id: courseId, tutor: req.user._id }) : null;

// Changing a live course sends it back for approval
export const markChanged = async (course) => {
  if (course.status !== 'approved') return;
  course.status = 'pending';
  course.submittedAt = new Date();
  await course.save();
};

export const LOCKED = 'This course is under review and cannot be edited';

// Finds a section and checks that the tutor owns its course
const ownSection = async (req) => {
  const { sectionId } = req.params;
  if (!isId(sectionId)) return {};
  const section = await Section.findById(sectionId);
  if (!section) return {};
  const course = await ownCourse(req, section.course);
  return course ? { section, course } : {};
};

export const getCurriculum = async (req, res, next) => {
  try {
    const course = await ownCourse(req, req.params.courseId);
    if (!course) return fail(res, 404, 'Course not found');

    const [sections, lessons] = await Promise.all([
      Section.find({ course: course._id }).sort({ order: 1 }).lean(),
      Lesson.find({ course: course._id }).sort({ order: 1 }).lean(),
    ]);

    res.json({
      course: { _id: course._id, title: course.title, status: course.status },
      sections: sections.map((s) => ({
        ...s,
        lessons: lessons.filter((l) => l.section.equals(s._id)),
      })),
    });
  } catch (err) {
    next(err);
  }
};

export const addSection = async (req, res, next) => {
  try {
    const course = await ownCourse(req, req.params.courseId);
    if (!course) return fail(res, 404, 'Course not found');
    if (course.status === 'pending') return fail(res, 409, LOCKED);

    const title = String(req.body?.title ?? '').trim();
    if (!title) return fail(res, 400, 'Module title is required');
    if (title.length > 100) return fail(res, 400, 'Module title cannot exceed 100 characters');

    const last = await Section.findOne({ course: course._id }).sort({ order: -1 });
    const section = await Section.create({
      course: course._id,
      title,
      order: (last?.order ?? 0) + 1,
    });
    await markChanged(course);
    res.status(201).json({ section });
  } catch (err) {
    next(err);
  }
};

export const renameSection = async (req, res, next) => {
  try {
    const { section, course } = await ownSection(req);
    if (!section) return fail(res, 404, 'Module not found');
    if (course.status === 'pending') return fail(res, 409, LOCKED);

    const title = String(req.body?.title ?? '').trim();
    if (!title) return fail(res, 400, 'Module title is required');
    if (title.length > 100) return fail(res, 400, 'Module title cannot exceed 100 characters');

    section.title = title;
    await section.save();
    await markChanged(course);
    res.json({ section });
  } catch (err) {
    next(err);
  }
};

export const deleteSection = async (req, res, next) => {
  try {
    const { section, course } = await ownSection(req);
    if (!section) return fail(res, 404, 'Module not found');
    if (course.status === 'pending') return fail(res, 409, LOCKED);

    const lessons = await Lesson.find({ section: section._id });
    await Lesson.deleteMany({ section: section._id });
    await Promise.all(lessons.map(deleteLessonFiles));
    await section.deleteOne();
    await markChanged(course);
    res.json({ message: 'Module deleted' });
  } catch (err) {
    next(err);
  }
};

// Fields a tutor may set directly (video and PDFs come through upload routes)
const LESSON_FIELDS = ['title', 'summary', 'notes', 'assignment', 'isPreview'];

const pickLessonFields = (body = {}) =>
  Object.fromEntries(
    LESSON_FIELDS.filter((key) => body[key] !== undefined).map((key) => [key, body[key]])
  );

// Schema validation failures are the client's mistake, not a server error
const handleError = (err, res, next) => {
  if (err.name === 'ValidationError') {
    return fail(res, 400, Object.values(err.errors)[0].message);
  }
  next(err);
};

// Finds a lesson and checks that the tutor owns its course
export const ownLesson = async (req) => {
  const { lessonId } = req.params;
  if (!isId(lessonId)) return {};
  const lesson = await Lesson.findById(lessonId);
  if (!lesson) return {};
  const course = await ownCourse(req, lesson.course);
  return course ? { lesson, course } : {};
};

export const addLesson = async (req, res, next) => {
  try {
    const { section, course } = await ownSection(req);
    if (!section) return fail(res, 404, 'Module not found');
    if (course.status === 'pending') return fail(res, 409, LOCKED);

    const last = await Lesson.findOne({ section: section._id }).sort({ order: -1 });
    const lesson = await Lesson.create({
      ...pickLessonFields(req.body),
      course: course._id,
      section: section._id,
      order: (last?.order ?? 0) + 1,
    });
    await markChanged(course);
    res.status(201).json({ lesson });
  } catch (err) {
    handleError(err, res, next);
  }
};

export const updateLesson = async (req, res, next) => {
  try {
    const { lesson, course } = await ownLesson(req);
    if (!lesson) return fail(res, 404, 'Lesson not found');
    if (course.status === 'pending') return fail(res, 409, LOCKED);

    lesson.set(pickLessonFields(req.body));
    if (lesson.isModified()) {
      await lesson.save();
      await markChanged(course);
    }
    res.json({ lesson });
  } catch (err) {
    handleError(err, res, next);
  }
};

export const deleteLesson = async (req, res, next) => {
  try {
    const { lesson, course } = await ownLesson(req);
    if (!lesson) return fail(res, 404, 'Lesson not found');
    if (course.status === 'pending') return fail(res, 409, LOCKED);

    await lesson.deleteOne();
    await deleteLessonFiles(lesson);
    await markChanged(course);
    res.json({ message: 'Lesson deleted' });
  } catch (err) {
    handleError(err, res, next);
  }
};
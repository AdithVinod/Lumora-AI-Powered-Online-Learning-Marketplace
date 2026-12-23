import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Section from '../models/Section.js';
import Lesson from '../models/Lesson.js';
import Enrollment from '../models/Enrollment.js';
import { signedUrl } from '../utils/cloudinaryMedia.js';

const isId = (v) => mongoose.isObjectIdOrHexString(v);
const fail = (res, code, message) => res.status(code).json({ message });

const percentOf = (done, total) =>
  total ? Math.min(100, Math.round((done / total) * 100)) : 0;

// The student's enrollment for this course, or null. Every route starts here.
const findEnrollment = (req) =>
  isId(req.params.courseId)
    ? Enrollment.findOne({ student: req.user._id, course: req.params.courseId })
    : null;

export const getCourseOutline = async (req, res, next) => {
  try {
    const query = findEnrollment(req);
    const enrollment = query && (await query);
    if (!enrollment) return fail(res, 403, 'Enroll in this course to start learning');

    const [course, sections, lessons] = await Promise.all([
      Course.findById(enrollment.course).select('title thumbnail').lean(),
      Section.find({ course: enrollment.course }).sort({ order: 1 }).lean(),
      Lesson.find({ course: enrollment.course })
        .sort({ order: 1 })
        .select('section title order video.duration resources.name isPreview')
        .lean(),
    ]);
    if (!course) return fail(res, 404, 'Course not found');

    const done = new Set(enrollment.completedLessons.map(String));
    res.json({
      course,
      percent: percentOf(done.size, lessons.length),
      completedAt: enrollment.completedAt ?? null,
      sections: sections.map((s) => ({
        _id: s._id,
        title: s.title,
        lessons: lessons
          .filter((l) => l.section.equals(s._id))
          .map((l) => ({
            _id: l._id,
            title: l.title,
            duration: l.video?.duration ?? 0,
            completed: done.has(String(l._id)),
          })),
      })),
    });
  } catch (err) {
    next(err);
  }
};

export const getLesson = async (req, res, next) => {
  try {
    const query = findEnrollment(req);
    const enrollment = query && (await query);
    if (!enrollment) return fail(res, 403, 'Enroll in this course to start learning');

    const { lessonId } = req.params;
    const lesson = isId(lessonId)
      ? await Lesson.findOne({ _id: lessonId, course: enrollment.course })
      : null;
    if (!lesson) return fail(res, 404, 'Lesson not found');

    await Enrollment.updateOne({ _id: enrollment._id }, { lastActiveAt: new Date() });

    res.json({
      lesson: {
        _id: lesson._id,
        title: lesson.title,
        summary: lesson.summary,
        notes: lesson.notes,
        assignment: lesson.assignment,
        video: lesson.video?.publicId
          ? { url: signedUrl(lesson.video, 'video'), duration: lesson.video.duration }
          : null,
        resources: lesson.resources.map((r) => ({
          _id: r._id,
          name: r.name,
          url: signedUrl(r, 'pdf'),
        })),
        completed: enrollment.completedLessons.some((id) => id.equals(lesson._id)),
      },
    });
  } catch (err) {
    next(err);
  }
};

const setCompleted = (done) => async (req, res, next) => {
  try {
    const query = findEnrollment(req);
    const enrollment = query && (await query);
    if (!enrollment) return fail(res, 403, 'Enroll in this course to start learning');

    const { lessonId } = req.params;
    const exists = isId(lessonId) && (await Lesson.exists({ _id: lessonId, course: enrollment.course }));
    if (!exists) return fail(res, 404, 'Lesson not found');

    // $addToSet / $pull keep this safe if the button is clicked twice
    const updated = await Enrollment.findByIdAndUpdate(
      enrollment._id,
      {
        [done ? '$addToSet' : '$pull']: { completedLessons: lessonId },
        lastActiveAt: new Date(),
      },
      { returnDocument: 'after' }
    );

    // Count only lessons that still exist, so deleted ones don't inflate progress
    const lessons = await Lesson.find({ course: enrollment.course }).select('_id').lean();
    const ids = new Set(lessons.map((l) => String(l._id)));
    const doneCount = updated.completedLessons.filter((id) => ids.has(String(id))).length;
    const finished = ids.size > 0 && doneCount >= ids.size;

    updated.completedAt = finished ? updated.completedAt ?? new Date() : undefined;
    await updated.save();

    res.json({ percent: percentOf(doneCount, ids.size), completedAt: updated.completedAt ?? null });
  } catch (err) {
    next(err);
  }
};

export const markComplete = setCompleted(true);
export const markIncomplete = setCompleted(false);
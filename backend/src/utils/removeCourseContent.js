import Section from '../models/Section.js';
import Lesson from '../models/Lesson.js';
import { deleteLessonFiles } from './cloudinaryMedia.js';

// Deletes a course's modules, lessons and uploaded files
export const removeCourseContent = async (courseId) => {
  const lessons = await Lesson.find({ course: courseId });
  await Promise.all([
    Lesson.deleteMany({ course: courseId }),
    Section.deleteMany({ course: courseId }),
  ]);
  await Promise.all(lessons.map(deleteLessonFiles));
};
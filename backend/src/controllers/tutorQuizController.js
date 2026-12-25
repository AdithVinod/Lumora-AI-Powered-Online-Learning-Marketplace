import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';

const MAX_QUESTIONS = 30;
const fail = (res, code, message) => res.status(code).json({ message });

// Returns the first problem found, or the cleaned questions
export const cleanQuestions = (raw) => {
  if (!Array.isArray(raw)) return { error: 'Questions must be a list' };
  if (raw.length > MAX_QUESTIONS) return { error: `A quiz can have at most ${MAX_QUESTIONS} questions` };

  const questions = [];
  for (let i = 0; i < raw.length; i++) {
    const q = raw[i] ?? {};
    const n = i + 1;
    const text = String(q.text ?? '').trim();
    if (!text) return { error: `Question ${n}: write the question` };
    if (text.length > 500) return { error: `Question ${n} is too long (max 500 characters)` };

    if (!Array.isArray(q.options)) return { error: `Question ${n}: add answer options` };
    const options = q.options.map((o) => String(o ?? '').trim());
    if (options.length < 2 || options.length > 6) return { error: `Question ${n}: use 2 to 6 options` };
    if (options.some((o) => !o)) return { error: `Question ${n}: an option is empty` };
    if (options.some((o) => o.length > 200)) return { error: `Question ${n}: an option is too long` };
    if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) {
      return { error: `Question ${n}: two options are the same` };
    }

    const correctIndex = Number(q.correctIndex);
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
      return { error: `Question ${n}: choose the correct answer` };
    }

    const explanation = String(q.explanation ?? '').trim();
    if (explanation.length > 500) return { error: `Question ${n}: explanation is too long` };

    questions.push({ text, options, correctIndex, explanation });
  }
  return { questions };
};

const ownCourse = (courseId, tutorId) =>
  mongoose.isObjectIdOrHexString(courseId)
    ? Course.findOne({ _id: courseId, tutor: tutorId }).select('title status')
    : null;

// GET /api/tutor/quizzes/:courseId  -> { course, quiz|null, attempts }
export const getQuiz = async (req, res, next) => {
  try {
    const course = await ownCourse(req.params.courseId, req.user._id);
    if (!course) return fail(res, 404, 'Course not found');

    const [quiz, attempts] = await Promise.all([
      Quiz.findOne({ course: course._id }).lean(),
      QuizAttempt.countDocuments({ course: course._id }),
    ]);
    res.json({ course: { _id: course._id, title: course.title }, quiz, attempts });
  } catch (err) {
    next(err);
  }
};

// PUT /api/tutor/quizzes/:courseId  -> create or replace the quiz
export const saveQuiz = async (req, res, next) => {
  try {
    const course = await ownCourse(req.params.courseId, req.user._id);
    if (!course) return fail(res, 404, 'Course not found');

    const { title, passPercent, questions: rawQuestions, published } = req.body ?? {};

    const { error, questions } = cleanQuestions(rawQuestions ?? []);
    if (error) return fail(res, 400, error);

    const pass = passPercent === undefined ? 60 : Number(passPercent);
    if (!Number.isInteger(pass) || pass < 1 || pass > 100) {
      return fail(res, 400, 'Pass mark must be a whole number from 1 to 100');
    }
    const cleanTitle = String(title ?? '').trim() || 'Final quiz';
    if (cleanTitle.length > 120) return fail(res, 400, 'Quiz title is too long (max 120 characters)');

    const isPublished = Boolean(published);
    if (isPublished && questions.length === 0) {
      return fail(res, 400, 'Add at least one question before publishing');
    }

    const quiz = await Quiz.findOneAndUpdate(
      { course: course._id },
      {
        title: cleanTitle,
        passPercent: pass,
        questions,
        published: isPublished,
        $setOnInsert: { tutor: req.user._id },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    res.json({ quiz });
  } catch (err) {
    if (err.code === 11000) return fail(res, 409, 'This course already has a quiz');
    next(err);
  }
};

// DELETE /api/tutor/quizzes/:courseId  -> also removes the attempts
export const deleteQuiz = async (req, res, next) => {
  try {
    const course = await ownCourse(req.params.courseId, req.user._id);
    if (!course) return fail(res, 404, 'Course not found');

    const quiz = await Quiz.findOneAndDelete({ course: course._id });
    if (!quiz) return fail(res, 404, 'This course has no quiz');
    await QuizAttempt.deleteMany({ quiz: quiz._id });
    res.json({ message: 'Quiz deleted' });
  } catch (err) {
    next(err);
  }
};
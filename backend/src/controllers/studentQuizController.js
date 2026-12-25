import mongoose from 'mongoose';
import Enrollment from '../models/Enrollment.js';
import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';

const fail = (res, code, message) => res.status(code).json({ message });

// Pure function, so the marking rules are easy to test
export const grade = (questions, answers, passPercent) => {
  const review = questions.map((q, i) => {
    const chosen = answers[i];
    return {
      question: q.text,
      options: q.options,
      chosen,
      correctIndex: q.correctIndex,
      correct: chosen === q.correctIndex,
      explanation: q.explanation,
    };
  });
  const score = review.filter((r) => r.correct).length;
  const total = questions.length;
  const percent = total ? Math.round((score / total) * 100) : 0;
  return { score, total, percent, passed: percent >= passPercent, review };
};

// Student must be enrolled; the quiz must exist and be published
const load = async (courseId, studentId) => {
  if (!mongoose.isObjectIdOrHexString(courseId)) return { code: 404, message: 'Course not found' };
  const enrollment = await Enrollment.findOne({ student: studentId, course: courseId });
  if (!enrollment) return { code: 403, message: 'Enroll in this course to take its quiz' };
  const quiz = await Quiz.findOne({ course: courseId, published: true });
  return { enrollment, quiz };
};

const versionOf = (quiz) => quiz.updatedAt.getTime();

// GET /api/student/quizzes/:courseId
// Locked until the course is 100% complete. Questions never include the answers.
export const getQuiz = async (req, res, next) => {
  try {
    const { code, message, enrollment, quiz } = await load(req.params.courseId, req.user._id);
    if (code) return fail(res, code, message);
    if (!quiz) return res.json({ quiz: null });

    const attempts = await QuizAttempt.find({ student: req.user._id, course: req.params.courseId })
      .sort({ createdAt: -1 })
      .select('percent passed score total createdAt')
      .limit(5)
      .lean();
    const best = await QuizAttempt.findOne({ student: req.user._id, course: req.params.courseId })
      .sort({ percent: -1 })
      .select('percent passed')
      .lean();

    const unlocked = Boolean(enrollment.completedAt);
    res.json({
      quiz: {
        title: quiz.title,
        passPercent: quiz.passPercent,
        questionCount: quiz.questions.length,
        locked: !unlocked,
        version: versionOf(quiz),
        questions: unlocked
          ? quiz.questions.map((q) => ({ _id: q._id, text: q.text, options: q.options }))
          : [],
      },
      best: best ? { percent: best.percent, passed: best.passed } : null,
      attempts,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/student/quizzes/:courseId/submit   body: { answers: [index|-1,...], version }
export const submitQuiz = async (req, res, next) => {
  try {
    const { code, message, enrollment, quiz } = await load(req.params.courseId, req.user._id);
    if (code) return fail(res, code, message);
    if (!quiz) return fail(res, 404, 'This course has no quiz');
    if (!enrollment.completedAt) return fail(res, 403, 'Finish all lessons to unlock the quiz');

    const { answers, version } = req.body ?? {};
    if (version !== undefined && Number(version) !== versionOf(quiz)) {
      return fail(res, 409, 'The quiz was updated. Please reload it and try again');
    }
    if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
      return fail(res, 400, 'Answer every question (or skip it) before submitting');
    }
    const valid = answers.every(
      (a, i) => Number.isInteger(a) && a >= -1 && a < quiz.questions[i].options.length
    );
    if (!valid) return fail(res, 400, 'One of the answers is not valid');

    const result = grade(quiz.questions, answers, quiz.passPercent);
    await QuizAttempt.create({
      quiz: quiz._id,
      course: quiz.course,
      student: req.user._id,
      tutor: quiz.tutor,
      answers,
      score: result.score,
      total: result.total,
      percent: result.percent,
      passed: result.passed,
    });
    res.json({ ...result, passPercent: quiz.passPercent });
  } catch (err) {
    next(err);
  }
};
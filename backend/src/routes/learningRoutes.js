import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  getCourseOutline,
  getLesson,
  markComplete,
  markIncomplete,
} from '../controllers/learningController.js';

const router = Router();

router.use(protect, authorize('student'));
router.get('/:courseId', getCourseOutline);
router.get('/:courseId/lessons/:lessonId', getLesson);
router.post('/:courseId/lessons/:lessonId/complete', markComplete);
router.delete('/:courseId/lessons/:lessonId/complete', markIncomplete);

export default router;
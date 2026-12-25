import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getQuiz, submitQuiz } from '../controllers/studentQuizController.js';

const router = Router();

router.use(protect, authorize('student'));
router.get('/:courseId', getQuiz);
router.post('/:courseId/submit', submitQuiz);

export default router;
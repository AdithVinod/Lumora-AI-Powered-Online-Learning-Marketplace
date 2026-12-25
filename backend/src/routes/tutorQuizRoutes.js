import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getQuiz, saveQuiz, deleteQuiz } from '../controllers/tutorQuizController.js';

const router = Router();

router.use(protect, authorize('tutor'));
router.get('/:courseId', getQuiz);
router.put('/:courseId', saveQuiz);
router.delete('/:courseId', deleteQuiz);

export default router;
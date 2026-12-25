import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { saveMyReview, deleteMyReview } from '../controllers/reviewController.js';

const router = Router();

router.use(protect, authorize('student'));
router.put('/:courseId', saveMyReview);
router.delete('/:courseId', deleteMyReview);

export default router;
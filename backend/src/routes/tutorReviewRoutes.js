import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getTutorReviews, replyToReview } from '../controllers/reviewController.js';

const router = Router();

router.use(protect, authorize('tutor'));
router.get('/', getTutorReviews);
router.put('/:reviewId/reply', replyToReview);

export default router;
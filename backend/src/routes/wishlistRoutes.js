import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getWishlist, addToWishlist, removeFromWishlist } from '../controllers/wishlistController.js';

const router = Router();

router.use(protect, authorize('student'));
router.get('/', getWishlist);
router.route('/:courseId').put(addToWishlist).delete(removeFromWishlist);

export default router;
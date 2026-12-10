import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getTutors, setTutorCategories } from '../controllers/adminTutorController.js';

const router = Router();

router.use(protect, authorize('admin'));
router.get('/', getTutors);
router.put('/:id/categories', setTutorCategories);

export default router;
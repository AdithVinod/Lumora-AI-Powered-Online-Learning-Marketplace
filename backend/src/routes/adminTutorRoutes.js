import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getTutors } from '../controllers/adminTutorController.js';

const router = Router();

router.use(protect, authorize('admin'));
router.get('/', getTutors);

export default router;
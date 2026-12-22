import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { enroll, getMyEnrollments } from '../controllers/enrollmentController.js';

const router = Router();

router.use(protect, authorize('student'));
router.post('/', enroll);
router.get('/', getMyEnrollments);

export default router;
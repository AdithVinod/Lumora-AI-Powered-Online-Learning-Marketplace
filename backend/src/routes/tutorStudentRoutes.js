import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getMyStudents } from '../controllers/tutorStudentController.js';

const router = Router();

router.use(protect, authorize('tutor'));
router.get('/', getMyStudents);

export default router;
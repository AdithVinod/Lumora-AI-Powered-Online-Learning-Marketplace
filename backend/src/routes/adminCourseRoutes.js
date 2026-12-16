import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  getCourseStats,
  getCourses,
  getCourse,
  approveCourse,
  rejectCourse,
} from '../controllers/adminCourseController.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/stats', getCourseStats); // must come before '/:id'
router.get('/', getCourses);
router.get('/:id', getCourse);
router.patch('/:id/approve', approveCourse);
router.patch('/:id/reject', rejectCourse);

export default router;
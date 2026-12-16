import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { handleImageUpload } from '../middleware/uploadMiddleware.js';
import {
  getMyCategories,
  getMyCourses,
  getMyCourse,
  createCourse,
  updateCourse,
  submitCourse,
  uploadThumbnail,
  deleteCourse,
  getMyCourseStats
} from '../controllers/tutorCourseController.js';

const router = Router();

router.use(protect, authorize('tutor'));

router.get('/categories', getMyCategories);
router.route('/courses').get(getMyCourses).post(createCourse);
router.get('/courses/stats', getMyCourseStats);
router
  .route('/courses/:id')
  .get(getMyCourse)
  .patch(updateCourse)
  .delete(deleteCourse);
router.post('/courses/:id/submit', submitCourse);
router.put('/courses/:id/thumbnail', handleImageUpload, uploadThumbnail);

export default router;
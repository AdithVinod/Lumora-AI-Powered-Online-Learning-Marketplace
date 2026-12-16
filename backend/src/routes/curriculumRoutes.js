import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  getCurriculum,
  addSection,
  renameSection,
  deleteSection,
  addLesson,
  updateLesson,
  deleteLesson,
} from '../controllers/curriculumController.js';

const router = Router();

router.use(protect, authorize('tutor'));
router.get('/:courseId', getCurriculum);
router.post('/:courseId/sections', addSection);
router.put('/sections/:sectionId', renameSection);
router.delete('/sections/:sectionId', deleteSection);
router.post('/sections/:sectionId/lessons', addLesson);
router.put('/lessons/:lessonId', updateLesson);
router.delete('/lessons/:lessonId', deleteLesson);

export default router;
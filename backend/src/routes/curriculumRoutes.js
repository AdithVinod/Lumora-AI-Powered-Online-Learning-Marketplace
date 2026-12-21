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
import {
  signLessonUpload,
  saveLessonMedia,
  getLessonMedia,
  removeVideo,
  removeResource,
} from '../controllers/lessonMediaController.js';

const router = Router();

router.use(protect, authorize('tutor'));
router.get('/:courseId', getCurriculum);
router.post('/:courseId/sections', addSection);
router.put('/sections/:sectionId', renameSection);
router.delete('/sections/:sectionId', deleteSection);
router.post('/sections/:sectionId/lessons', addLesson);
router.put('/lessons/:lessonId', updateLesson);
router.delete('/lessons/:lessonId', deleteLesson);
router.get('/lessons/:lessonId/media', getLessonMedia);
router.post('/lessons/:lessonId/media/signature', signLessonUpload);
router.post('/lessons/:lessonId/media', saveLessonMedia);
router.delete('/lessons/:lessonId/video', removeVideo);
router.delete('/lessons/:lessonId/resources/:resourceId', removeResource);

export default router;
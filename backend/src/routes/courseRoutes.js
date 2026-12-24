import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getCatalog,
  getCatalogCategories,
  getCourseDetail,
  getPreviewLesson,
} from '../controllers/catalogController.js';

const router = Router();

router.use(protect); // any logged-in user
router.get('/categories', getCatalogCategories);
router.get('/', getCatalog);
router.get('/:id', getCourseDetail);
router.get('/:id/preview/:lessonId', getPreviewLesson);

export default router;
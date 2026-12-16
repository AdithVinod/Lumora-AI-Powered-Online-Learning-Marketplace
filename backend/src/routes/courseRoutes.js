import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getCatalog, getCatalogCategories } from '../controllers/catalogController.js';

const router = Router();

router.use(protect); // any logged-in user
router.get('/categories', getCatalogCategories);
router.get('/', getCatalog);

export default router;
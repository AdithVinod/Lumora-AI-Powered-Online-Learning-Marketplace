import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getDashboard } from '../controllers/adminDashboardController.js';

const router = Router();

router.get('/', protect, authorize('admin'), getDashboard);

export default router;
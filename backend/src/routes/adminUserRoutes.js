import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getUsers, setUserStatus } from '../controllers/adminUserController.js';

const router = Router();

router.use(protect, authorize('admin'));
router.get('/', getUsers);
router.patch('/:id/status', setUserStatus);

export default router;
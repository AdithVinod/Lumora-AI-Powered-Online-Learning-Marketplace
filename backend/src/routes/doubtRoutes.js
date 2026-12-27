import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { history, listConversations, read, send } from '../controllers/doubtController.js';

const router = Router();

router.use(protect, authorize('student', 'tutor'));
router.get('/conversations', listConversations);
router.get('/:courseId/messages', history);
router.post('/:courseId/messages', send);
router.post('/:courseId/read', read);

export default router;
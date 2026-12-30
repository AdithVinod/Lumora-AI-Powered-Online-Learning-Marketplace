import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { handleImageUpload } from '../middleware/uploadMiddleware.js';
import { loginLimiter } from '../middleware/rateLimiters.js';
import {
  getProfile,
  updateProfile,
  updateAvatar,
  removeAvatar,
  changePassword,
} from '../controllers/profileController.js';

const router = Router();

router.use(protect);
router.route('/').get(getProfile).patch(updateProfile);
router.route('/avatar').put(handleImageUpload, updateAvatar).delete(removeAvatar);
router.put('/password', loginLimiter, changePassword);

export default router;
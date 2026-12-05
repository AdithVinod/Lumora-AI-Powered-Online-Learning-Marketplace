import { Router } from 'express';
import { register, login, getMe, refresh, logout } from '../controllers/authController.js';
import { registerRules, loginRules } from '../validators/authValidators.js';
import { loginLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { forgotPasswordRules, resetPasswordRules } from '../validators/authValidators.js';
import { forgotLimiter } from '../middleware/rateLimiters.js';
import { forgotPassword, resetPassword } from '../controllers/authController.js';
import { googleAuth } from '../controllers/authController.js';
import { googleRules } from '../validators/authValidators.js';

const router = Router();

router.post('/register', registerRules, validate, register);
router.post('/login', loginLimiter, loginRules, validate, login);
router.get('/me', protect, getMe);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.post('/forgot-password', forgotLimiter, forgotPasswordRules, validate, forgotPassword);
router.post('/reset-password/:token', resetPasswordRules, validate, resetPassword);
router.post('/google', loginLimiter, googleRules, validate, googleAuth);

// TEMPORARY test route, delete after testing
// router.get('/tutor-only', protect, authorize('tutor'), (req, res) => {
//   res.json({ message: 'Welcome, tutor' });
// });

export default router;
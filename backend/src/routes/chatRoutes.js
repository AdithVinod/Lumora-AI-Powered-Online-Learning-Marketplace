import { Router } from 'express';
import { landingChat } from '../controllers/chatController.js';
import { landingChatRules } from '../validators/chatValidators.js';
import { validate } from '../middleware/validate.js';
import { chatLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.post('/landing', chatLimiter, landingChatRules, validate, landingChat);

export default router;
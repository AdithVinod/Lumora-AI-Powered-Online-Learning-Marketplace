import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import * as p from '../controllers/paymentController.js';

const router = Router();

router.use(protect, authorize('student'));
router.get('/', p.listPayments);
router.post('/order', p.createOrder);
router.post('/verify', p.verifyPayment);
router.get('/:id', p.getPayment);

export default router;
import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import * as c from '../controllers/couponController.js';

export const adminCouponRoutes = Router();
adminCouponRoutes.use(protect, authorize('admin'));
adminCouponRoutes.route('/').get(c.listCoupons).post(c.createCoupon);
adminCouponRoutes.route('/:id').patch(c.updateCoupon).delete(c.deleteCoupon);

export const studentCouponRoutes = Router();
studentCouponRoutes.use(protect, authorize('student'));
studentCouponRoutes.get('/available/:courseId', c.availableCoupons);
studentCouponRoutes.post('/apply', c.applyCoupon);
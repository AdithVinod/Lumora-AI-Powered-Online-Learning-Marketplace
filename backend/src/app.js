import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/authRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import chatRoutes from './routes/chatRoutes.js';
import categoryRoutes from "./routes/categoryRoutes.js";
import adminUserRoutes from './routes/adminUserRoutes.js';
import adminTutorRoutes from './routes/adminTutorRoutes.js';
import tutorRoutes from './routes/tutorRoutes.js';
import adminCourseRoutes from './routes/adminCourseRoutes.js';
import adminDashboardRoutes from './routes/adminDashboardRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import curriculumRoutes from './routes/curriculumRoutes.js';
import enrollmentRoutes from './routes/enrollmentRoutes.js';
import learningRoutes from './routes/learningRoutes.js';
import tutorStudentRoutes from './routes/tutorStudentRoutes.js';
import studentReviewRoutes from './routes/studentReviewRoutes.js';
import tutorReviewRoutes from './routes/tutorReviewRoutes.js';
import tutorQuizRoutes from './routes/tutorQuizRoutes.js';
import studentQuizRoutes from './routes/studentQuizRoutes.js';
import doubtRoutes from './routes/doubtRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import { adminCouponRoutes, studentCouponRoutes } from './routes/couponRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';


const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use("/api/admin/categories", categoryRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/admin/tutors', adminTutorRoutes);
app.use('/api/admin/courses', adminCourseRoutes);
app.use('/api/tutor', tutorRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/tutor/curriculum', curriculumRoutes);
app.use('/api/student/enrollments', enrollmentRoutes);
app.use('/api/student/learn', learningRoutes);
app.use('/api/tutor/students', tutorStudentRoutes);
app.use('/api/student/reviews', studentReviewRoutes);
app.use('/api/tutor/reviews', tutorReviewRoutes);
app.use('/api/tutor/quizzes', tutorQuizRoutes);
app.use('/api/student/quizzes', studentQuizRoutes);
app.use('/api/doubts', doubtRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/student/wishlist', wishlistRoutes);
app.use('/api/admin/coupons', adminCouponRoutes);
app.use('/api/student/coupons', studentCouponRoutes);
app.use('/api/student/payments', paymentRoutes);


app.use(cookieParser());

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use('/api/chat', chatRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use(errorHandler);

export default app;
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


const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use("/api/admin/categories", categoryRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/admin/tutors', adminTutorRoutes);
app.use('/api/tutor', tutorRoutes);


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
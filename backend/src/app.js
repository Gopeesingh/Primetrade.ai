import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import userRoutes from './routes/userRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

// CORS Configuration
app.use(
  cors({
    origin: process.env.CORE_ORIGIN || 'http://localhost:3000',
    credentials: true,
  })
);

// Body Parser Middlewares
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));

// Cookie Parser Middleware
app.use(cookieParser());

// Static Files
app.use(express.static('public'));

// API Routes
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/tasks', taskRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error Handler Middleware (must be last)
app.use(errorHandler);

export default app;
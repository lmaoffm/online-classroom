import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { CLIENT_URL } from './config/env.js';

const app = express();

// Bảo mật HTTP headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Cấu hình CORS
app.use(cors({
  origin: CLIENT_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Giới hạn request body
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiter cho auth route / các route nhạy cảm
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max: 100, // Giới hạn mỗi IP 100 request trong 15 phút
  message: { success: false, message: 'Quá nhiều yêu cầu từ IP này, vui lòng thử lại sau 15 phút.' }
});
app.use('/api/', limiter);

// Route kiểm tra sức khỏe hệ thống
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Online Classroom API đang hoạt động bình thường',
    timestamp: new Date().toISOString()
  });
});

// Đăng ký các routes chính
import authRoutes from './routes/authRoutes.js';
import errorHandler from './middleware/error.js';

app.use('/api/auth', authRoutes);

import categoryRoutes from './routes/categoryRoutes.js';
import courseRoutes from './routes/courseRoutes.js';

app.use('/api/categories', categoryRoutes);
import enrollmentRoutes from './routes/enrollmentRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import submissionRoutes from './routes/submissionRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

app.use('/api', enrollmentRoutes);
app.use('/api', assignmentRoutes);
app.use('/api', submissionRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api/courses', courseRoutes);

// Route 404 handler cho các endpoint không tồn tại
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy đường dẫn ${req.originalUrl}`
  });
});

// Middleware xử lý lỗi tập trung
app.use(errorHandler);

export default app;

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { CLIENT_URL } from './config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Bảo mật HTTP headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      frameSrc: ["'self'", 'blob:'],
      imgSrc: ["'self'", 'data:', 'blob:']
    }
  },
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

// Rate limiter chặt cho /api/auth/login và /api/auth/register (20 request / 15 phút / IP)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Quá nhiều yêu cầu đăng nhập/đăng ký từ IP này, vui lòng thử lại sau 15 phút.' }
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Rate limiter chung thoải mái cho các phần còn lại (1000 request / 15 phút / IP)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Quá nhiều yêu cầu, vui lòng thử lại sau.' }
});
app.use('/api/', generalLimiter);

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
import notificationRoutes from './routes/notificationRoutes.js';

app.use('/api', enrollmentRoutes);
app.use('/api', assignmentRoutes);
app.use('/api', submissionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

app.use('/api/courses', courseRoutes);

// Phục vụ frontend static files nếu build tồn tại (Production mode deployment)
const frontendDist = path.resolve(__dirname, '../../frontend/dist');
app.use(express.static(frontendDist));

app.get('*', (req, res, next) => {
  if (req.originalUrl.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(frontendDist, 'index.html'));
});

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

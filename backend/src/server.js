import app from './app.js';
import { PORT } from './config/env.js';
import { connectDB } from './config/db.js';

// Kết nối database trước khi khởi động server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server đang chạy trên cổng ${PORT} ở chế độ ${process.env.NODE_ENV || 'development'}`);
  });
});

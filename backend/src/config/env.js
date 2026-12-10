import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Nạp file .env từ thư mục backend/ với đường dẫn tuyệt đối
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const missingVars = [];
if (!process.env.JWT_SECRET) missingVars.push('JWT_SECRET');
if (!process.env.MONGODB_URI) missingVars.push('MONGODB_URI');

if (missingVars.length > 0) {
  console.error(`[CRITICAL ERROR] Thiếu biến môi trường bắt buộc: ${missingVars.join(', ')}. Vui lòng cấu hình trong file .env`);
  process.exit(1);
}

export const PORT = process.env.PORT || 5000;
export const MONGODB_URI = process.env.MONGODB_URI;
export const JWT_SECRET = process.env.JWT_SECRET;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
export const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
export const NODE_ENV = process.env.NODE_ENV || 'development';
// Không bắt buộc: nếu để trống, tính năng Đăng nhập/Đăng ký bằng Google sẽ báo lỗi rõ ràng ở backend.
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';

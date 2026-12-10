import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import ApiError from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, '../../uploads');

// Tự động tạo thư mục uploads tuyệt đối nếu chưa có
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Cấu hình lưu trữ file upload với đường dẫn tuyệt đối
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const randomName = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${randomName}-${Date.now()}${ext}`);
  }
});

// Bộ lọc file nghiêm ngặt
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip',
    'application/x-zip-compressed',
    'image/png',
    'image/jpeg',
    'image/jpg'
  ];

  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExtensions = ['.pdf', '.doc', '.docx', '.zip', '.png', '.jpg', '.jpeg'];

  if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Định dạng file không được hỗ trợ. Chỉ cho phép PDF, DOC/DOCX, ZIP, PNG, JPG.'), false);
  }
};

export const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: fileFilter
});

const assignmentExtensions = new Set([
  '.pdf', '.doc', '.docx', '.odt', '.rtf', '.txt',
  '.ppt', '.pptx', '.xls', '.xlsx', '.csv', '.zip', '.rar', '.7z',
  '.png', '.jpg', '.jpeg'
]);

const assignmentFileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (assignmentExtensions.has(ext)) return cb(null, true);
  cb(new ApiError(400, 'Định dạng chưa được hỗ trợ. Hãy chọn PDF, Word, PowerPoint, Excel, TXT, ZIP, RAR, 7Z hoặc ảnh PNG/JPG.'), false);
};

// Tệp đề bài và bài nộp dùng bộ lọc riêng, không làm thay đổi giới hạn tài liệu khóa học.
export const assignmentUpload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: assignmentFileFilter
});

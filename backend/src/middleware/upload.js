import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import ApiError from '../utils/ApiError.js';

// Cấu hình lưu trữ file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    // Tạo tên file ngẫu nhiên bảo mật, không dùng tên gốc từ client
    const randomName = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${randomName}-${Date.now()}${ext}`);
  }
});

// Bộ lọc file
const fileFilter = (req, file, cb) => {
  // Cho phép: PDF, DOC/DOCX, ZIP, PNG/JPG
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

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Định dạng file không được hỗ trợ. Chỉ cho phép PDF, DOC/DOCX, ZIP, PNG, JPG.'), false);
  }
};

export const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Giới hạn 10MB mỗi file
  fileFilter: fileFilter
});

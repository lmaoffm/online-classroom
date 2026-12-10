import { NODE_ENV } from '../config/env.js';

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Lỗi máy chủ nội bộ';

  // Xử lý lỗi Mongoose CastError (ObjectId không hợp lệ)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Không tìm thấy tài nguyên với định dạng ID: ${err.value}`;
  }

  // Xử lý lỗi Mongoose Duplicate Key (trùng lặp dữ liệu unique)
  if (err.code && err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'trường dữ liệu';
    message = `Giá trị của '${field}' đã tồn tại trong hệ thống. Vui lòng sử dụng giá trị khác.`;
  }

  // Xử lý lỗi Mongoose ValidationError
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors).map((val) => val.message);
    message = `Dữ liệu không hợp lệ: ${errors.join('. ')}`;
  }

  // Xử lý lỗi JWT
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token xác thực không hợp lệ.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token xác thực đã hết hạn.';
  }

  // Xử lý lỗi Multer file upload
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'Kích thước file vượt quá giới hạn cho phép (tối đa 10MB với tài liệu khóa học, 20MB với đề bài và bài nộp).';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(NODE_ENV === 'development' && { stack: err.stack })
  });
};

export default errorHandler;

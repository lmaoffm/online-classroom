import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { JWT_SECRET } from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Kiểm tra header Authorization có chứa Bearer token không
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new ApiError(401, 'Không tìm thấy token xác thực. Vui lòng đăng nhập lại.');
  }

  // Giải mã token
  const decoded = jwt.verify(token, JWT_SECRET);

  // Kiểm tra user có còn tồn tại trong DB không và lấy thông tin mới nhất
  const currentUser = await User.findById(decoded.id).select('+isActive');
  if (!currentUser) {
    throw new ApiError(401, 'Tài liệu liên kết với token này không còn tồn tại.');
  }

  // Kiểm tra tài khoản có bị khóa (isActive = false) hay không
  if (!currentUser.isActive) {
    throw new ApiError(403, 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.');
  }

  // Gắn user vào req để dùng cho các middleware / controller phía sau
  req.user = currentUser;
  next();
});

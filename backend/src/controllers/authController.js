import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import { JWT_SECRET, JWT_EXPIRES_IN, GOOGLE_CLIENT_ID } from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const googleClient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;

// Hàm tạo JWT token cho user
const signToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN
  });
};

// @desc    Đăng ký tài khoản (chỉ cho phép student hoặc teacher, KHÔNG cho phép admin)
// @route   POST /api/auth/register
// @access  Public
export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role } = req.body;

  // Kiểm tra nếu client cố tình đăng ký role admin
  if (role && role === 'admin') {
    return next(new ApiError(403, 'Không được phép tự đăng ký tài khoản Quản trị viên (Admin).'));
  }

  // Kiểm tra email đã tồn tại chưa
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new ApiError(409, 'Email này đã được sử dụng bởi tài khoản khác.'));
  }

  // Tạo user mới (mặc định role là student nếu không truyền hoặc là teacher)
  const userRole = role && ['student', 'teacher'].includes(role) ? role : 'student';

  const user = await User.create({
    name,
    email,
    password,
    role: userRole
  });

  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Đăng ký tài khoản thành công',
    token,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    }
  });
});

// @desc    Đăng nhập hệ thống
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ApiError(400, 'Vui lòng cung cấp đầy đủ email và mật khẩu.'));
  }

  // Tìm user và lấy trường password (vì mặc định select: false)
  const user = await User.findOne({ email }).select('+password +isActive');
  if (!user || !(await user.comparePassword(password))) {
    return next(new ApiError(401, 'Email hoặc mật khẩu không chính xác.'));
  }

  // Kiểm tra tài khoản có bị khóa không
  if (!user.isActive) {
    return next(new ApiError(403, 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.'));
  }

  const token = signToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Đăng nhập thành công',
    token,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    }
  });
});

// @desc    Đăng ký/Đăng nhập bằng tài khoản Google (Google Identity Services ID token)
//          - Nếu email đã tồn tại -> liên kết googleId vào tài khoản đó rồi đăng nhập
//          - Nếu chưa tồn tại -> tạo tài khoản mới với role mặc định "student"
// @route   POST /api/auth/google
// @access  Public
export const googleAuth = asyncHandler(async (req, res, next) => {
  const { credential } = req.body;

  if (!GOOGLE_CLIENT_ID || !googleClient) {
    return next(new ApiError(500, 'Server chưa được cấu hình GOOGLE_CLIENT_ID. Vui lòng liên hệ quản trị viên.'));
  }

  if (!credential) {
    return next(new ApiError(400, 'Thiếu thông tin xác thực Google (credential).'));
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID
    });
    payload = ticket.getPayload();
  } catch (err) {
    return next(new ApiError(401, 'Xác thực Google thất bại. Token không hợp lệ hoặc đã hết hạn.'));
  }

  const { sub: googleId, email, name, email_verified: emailVerified } = payload;

  if (!emailVerified) {
    return next(new ApiError(401, 'Email Google của bạn chưa được xác minh.'));
  }

  // Tìm theo googleId trước, sau đó fallback theo email để liên kết tài khoản đã đăng ký bằng mật khẩu
  let user = await User.findOne({ $or: [{ googleId }, { email }] }).select('+isActive');

  if (user) {
    if (!user.googleId) {
      user.googleId = googleId;
      await user.save();
    }
  } else {
    user = await User.create({
      name,
      email,
      googleId,
      role: 'student' // Đăng ký qua Google mặc định là Student, có thể nâng cấp sau qua Admin
    });
  }

  if (!user.isActive) {
    return next(new ApiError(403, 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.'));
  }

  const token = signToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Đăng nhập bằng Google thành công',
    token,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    }
  });
});

// @desc    Lấy thông tin tài khoản hiện tại (me)
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res, next) => {
  // req.user đã được gán qua middleware protect (đồng thời kiểm tra isActive)
  res.status(200).json({
    success: true,
    data: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      isActive: req.user.isActive
    }
  });
});

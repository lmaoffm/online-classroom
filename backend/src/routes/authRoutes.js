import express from 'express';
import { body } from 'express-validator';
import { register, login, googleAuth, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/register',
  [
    body('name', 'Họ tên là bắt buộc').notEmpty().trim(),
    body('email', 'Email không hợp lệ').isEmail().normalizeEmail(),
    body('password', 'Mật khẩu phải có ít nhất 6 ký tự').isLength({ min: 6 })
  ],
  validate,
  register
);

router.post(
  '/login',
  [
    body('email', 'Email không hợp lệ').isEmail().normalizeEmail(),
    body('password', 'Mật khẩu là bắt buộc').notEmpty()
  ],
  validate,
  login
);

router.post(
  '/google',
  [body('credential', 'Thiếu thông tin xác thực Google').notEmpty()],
  validate,
  googleAuth
);

router.get('/me', protect, getMe);

export default router;

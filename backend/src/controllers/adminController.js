import User from '../models/User.js';
import Course from '../models/Course.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Danh sách người dùng (phân trang, tìm kiếm, lọc theo role), khóa/mở khóa tài khoản. Admin không được tự khóa chính mình, không được khóa Admin khác.
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  let query = {};

  if (req.query.role && ['admin', 'teacher', 'student'].includes(req.query.role)) {
    query.role = req.query.role;
  }

  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } }
    ];
  }

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select('+isActive')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    count: users.length,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      limit
    },
    data: users
  });
});

// @desc    Khóa / Mở khóa tài khoản người dùng
// @route   PATCH /api/admin/users/:id/status
// @access  Private/Admin
export const toggleUserStatus = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Admin không được tự khóa chính mình
  if (id === req.user._id.toString()) {
    return next(new ApiError(403, 'Bạn không thể tự khóa tài khoản của chính mình.'));
  }

  const targetUser = await User.findById(id).select('+isActive');
  if (!targetUser) {
    return next(new ApiError(404, 'Không tìm thấy người dùng.'));
  }

  // Không được khóa Admin khác
  if (targetUser.role === 'admin') {
    return next(new ApiError(403, 'Không thể khóa tài khoản của Quản trị viên khác.'));
  }

  targetUser.isActive = !targetUser.isActive;
  await targetUser.save();

  res.status(200).json({
    success: true,
    message: `Tài khoản đã được ${targetUser.isActive ? 'mở khóa' : 'khóa'} thành công.`,
    data: {
      id: targetUser._id,
      name: targetUser.name,
      email: targetUser.email,
      role: targetUser.role,
      isActive: targetUser.isActive
    }
  });
});

// @desc    Xem toàn bộ khóa học (Admin)
// @route   GET /api/admin/courses
// @access  Private/Admin
export const getAdminCourses = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  let query = {};
  if (req.query.search) {
    query.title = { $regex: req.query.search, $options: 'i' };
  }

  const total = await Course.countDocuments(query);
  const courses = await Course.find(query)
    .populate('category', 'name')
    .populate('teacher', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    count: courses.length,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      limit
    },
    data: courses
  });
});

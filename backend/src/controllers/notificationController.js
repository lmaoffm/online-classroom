import Notification from '../models/Notification.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Lấy danh sách thông báo của người dùng hiện tại (mới nhất trước)
// @route   GET /api/notifications/mine
// @access  Private
export const getMyNotifications = asyncHandler(async (req, res, next) => {
  const limit = parseInt(req.query.limit, 10) || 20;

  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(limit),
    Notification.countDocuments({ user: req.user._id, isRead: false })
  ]);

  res.status(200).json({
    success: true,
    count: notifications.length,
    unreadCount,
    data: notifications
  });
});

// @desc    Lấy số lượng thông báo chưa đọc (dùng để hiển thị badge trên chuông thông báo)
// @route   GET /api/notifications/unread-count
// @access  Private
export const getUnreadCount = asyncHandler(async (req, res, next) => {
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
  res.status(200).json({ success: true, unreadCount });
});

// @desc    Đánh dấu 1 thông báo đã đọc
// @route   PATCH /api/notifications/:id/read
// @access  Private
export const markAsRead = asyncHandler(async (req, res, next) => {
  const notification = await Notification.findOne({ _id: req.params.id, user: req.user._id });
  if (!notification) {
    return next(new ApiError(404, 'Không tìm thấy thông báo.'));
  }
  notification.isRead = true;
  await notification.save();

  res.status(200).json({ success: true, data: notification });
});

// @desc    Đánh dấu tất cả thông báo đã đọc
// @route   PATCH /api/notifications/read-all
// @access  Private
export const markAllAsRead = asyncHandler(async (req, res, next) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.status(200).json({ success: true, message: 'Đã đánh dấu tất cả thông báo là đã đọc.' });
});

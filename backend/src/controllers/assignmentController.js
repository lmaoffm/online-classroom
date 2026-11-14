import Assignment from '../models/Assignment.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Xem danh sách bài tập của khóa học (Student đã ghi danh hoặc Teacher chủ khóa mới được xem)
// @route   GET /api/courses/:id/assignments
// @access  Private
export const getCourseAssignments = asyncHandler(async (req, res, next) => {
  const { id: courseId } = req.params;

  const course = await Course.findById(courseId);
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  // Kiểm tra quyền: Admin hoặc Teacher chủ khóa hoặc Student đã ghi danh
  const isTeacherOrAdmin =
    req.user.role === 'admin' || course.teacher.toString() === req.user._id.toString();

  if (!isTeacherOrAdmin) {
    if (req.user.role !== 'student') {
      return next(new ApiError(403, 'Bạn không có quyền truy cập.'));
    }
    const isEnrolled = await Enrollment.findOne({ student: req.user._id, course: courseId });
    if (!isEnrolled) {
      return next(new ApiError(403, 'Bạn chưa ghi danh vào khóa học này nên không thể xem bài tập.'));
    }
  }

  const assignments = await Assignment.find({ course: courseId }).sort({ dueDate: 1 });

  res.status(200).json({
    success: true,
    count: assignments.length,
    data: assignments
  });
});

// @desc    Tạo bài tập trong khóa học (Teacher)
// @route   POST /api/courses/:id/assignments
// @access  Private/Teacher
export const createAssignment = asyncHandler(async (req, res, next) => {
  const { id: courseId } = req.params;
  const { title, description, dueDate, maxScore } = req.body;

  const course = await Course.findById(courseId);
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền tạo bài tập cho khóa học của giáo viên khác.'));
  }

  const assignment = await Assignment.create({
    course: courseId,
    title,
    description,
    dueDate,
    maxScore: maxScore || 100
  });

  res.status(201).json({
    success: true,
    message: 'Tạo bài tập thành công',
    data: assignment
  });
});

// @desc    Cập nhật bài tập (Teacher)
// @route   PUT /api/assignments/:id
// @access  Private/Teacher
export const updateAssignment = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { title, description, dueDate, maxScore } = req.body;

  const assignment = await Assignment.findById(id).populate('course');
  if (!assignment) {
    return next(new ApiError(404, 'Không tìm thấy bài tập.'));
  }

  const course = assignment.course;
  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền chỉnh sửa bài tập này.'));
  }

  if (title) assignment.title = title;
  if (description) assignment.description = description;
  if (dueDate) assignment.dueDate = dueDate;
  if (maxScore !== undefined) assignment.maxScore = maxScore;

  await assignment.save();

  res.status(200).json({
    success: true,
    message: 'Cập nhật bài tập thành công',
    data: assignment
  });
});

// @desc    Xóa bài tập (Teacher)
// @route   DELETE /api/assignments/:id
// @access  Private/Teacher
export const deleteAssignment = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const assignment = await Assignment.findById(id).populate('course');
  if (!assignment) {
    return next(new ApiError(404, 'Không tìm thấy bài tập.'));
  }

  const course = assignment.course;
  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền xóa bài tập này.'));
  }

  await assignment.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Xóa bài tập thành công'
  });
});

import Assignment from '../models/Assignment.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { deleteStoredUpload, getUploadMimeType, sendStoredUpload } from '../utils/fileStorage.js';
import { deleteAssignmentsCascade } from '../utils/cascadeDelete.js';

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
    deleteStoredUpload(req.file?.path);
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    deleteStoredUpload(req.file?.path);
    return next(new ApiError(403, 'Bạn không có quyền tạo bài tập cho khóa học của giáo viên khác.'));
  }

  let assignment;
  try {
    assignment = await Assignment.create({
      course: courseId,
      title,
      description,
      dueDate,
      maxScore: maxScore || 100,
      ...(req.file && {
        attachmentPath: req.file.path,
        attachmentName: req.file.originalname,
        attachmentMimeType: getUploadMimeType(req.file.originalname),
        attachmentSize: req.file.size
      })
    });
  } catch (error) {
    deleteStoredUpload(req.file?.path);
    return next(error);
  }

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

  const assignment = await Assignment.findById(id).select('+attachmentPath').populate('course');
  if (!assignment) {
    deleteStoredUpload(req.file?.path);
    return next(new ApiError(404, 'Không tìm thấy bài tập.'));
  }

  const course = assignment.course;
  if (!course) {
    deleteStoredUpload(req.file?.path);
    return next(new ApiError(404, 'Không tìm thấy khóa học của bài tập.'));
  }
  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    deleteStoredUpload(req.file?.path);
    return next(new ApiError(403, 'Bạn không có quyền chỉnh sửa bài tập này.'));
  }

  const previousAttachmentPath = assignment.attachmentPath;
  if (title) assignment.title = title;
  if (description) assignment.description = description;
  if (dueDate) assignment.dueDate = dueDate;
  if (maxScore !== undefined) assignment.maxScore = maxScore;
  if (req.file) {
    assignment.attachmentPath = req.file.path;
    assignment.attachmentName = req.file.originalname;
    assignment.attachmentMimeType = getUploadMimeType(req.file.originalname);
    assignment.attachmentSize = req.file.size;
  }

  try {
    await assignment.save();
  } catch (error) {
    deleteStoredUpload(req.file?.path);
    return next(error);
  }
  if (req.file && previousAttachmentPath) deleteStoredUpload(previousAttachmentPath);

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

  const assignment = await Assignment.findById(id).select('+attachmentPath').populate('course');
  if (!assignment) {
    return next(new ApiError(404, 'Không tìm thấy bài tập.'));
  }

  const course = assignment.course;
  if (!course) return next(new ApiError(404, 'Không tìm thấy khóa học của bài tập.'));
  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền xóa bài tập này.'));
  }

  await deleteAssignmentsCascade({ _id: assignment._id });

  res.status(200).json({
    success: true,
    message: 'Xóa bài tập thành công'
  });
});

// @route   GET /api/assignments/:id/attachment
// @access  Private/Teacher, enrolled Student, or Admin
export const downloadAssignmentAttachment = asyncHandler(async (req, res, next) => {
  const assignment = await Assignment.findById(req.params.id)
    .select('+attachmentPath')
    .populate('course', 'teacher');
  if (!assignment) return next(new ApiError(404, 'Không tìm thấy bài tập.'));
  if (!assignment.attachmentPath) return next(new ApiError(404, 'Bài tập chưa có tệp đính kèm.'));

  const course = assignment.course;
  if (!course) return next(new ApiError(404, 'Không tìm thấy khóa học của bài tập.'));
  const isTeacherOrAdmin = req.user.role === 'admin'
    || course.teacher.toString() === req.user._id.toString();
  if (!isTeacherOrAdmin) {
    if (req.user.role !== 'student') return next(new ApiError(403, 'Bạn không có quyền tải tệp này.'));
    const isEnrolled = await Enrollment.findOne({ student: req.user._id, course: course._id });
    if (!isEnrolled) return next(new ApiError(403, 'Bạn chưa ghi danh vào khóa học này.'));
  }

  return sendStoredUpload(res, next, assignment.attachmentPath, assignment.attachmentName);
});

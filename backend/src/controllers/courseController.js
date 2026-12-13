import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { deleteAssignmentsCascade } from '../utils/cascadeDelete.js';
import { deleteStoredUpload } from '../utils/fileStorage.js';
import fs from 'fs';
import path from 'path';

// Người chưa được học chỉ thấy tên và loại tài liệu, không thấy nội dung
const toPreview = (course) => {
  const data = course.toJSON();
  data.documents = (data.documents || []).map(({ _id, title, type }) => ({ _id, title, type }));
  return data;
};

// @desc    Lấy danh sách khóa học (Published, tìm kiếm theo tên, lọc theo danh mục, phân trang)
// @route   GET /api/courses
// @access  Public
export const getCourses = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 12;
  const skip = (page - 1) * limit;

  let query = { isPublished: true };

  if (req.query.search) {
    const escapedSearch = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.title = { $regex: escapedSearch, $options: 'i' };
  }

  if (req.query.category) {
    query.category = req.query.category;
  }

  const total = await Course.countDocuments(query);
  const courses = await Course.find(query)
    .populate('category', 'name description')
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
    data: courses.map(toPreview)
  });
});

// @desc    Lấy chi tiết khóa học theo ID
// @route   GET /api/courses/:id
// @access  Public/Private
export const getCourseById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const course = await Course.findById(id)
    .populate('category', 'name description')
    .populate('teacher', 'name email');

  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  const isOwnerOrAdmin = Boolean(req.user)
    && (req.user.role === 'admin' || course.teacher?._id.toString() === req.user._id.toString());

  // Nếu khóa học chưa xuất bản (isPublished: false), chỉ cho phép Teacher sở hữu hoặc Admin xem
  if (!course.isPublished && !isOwnerOrAdmin) {
    return next(new ApiError(403, 'Khóa học này chưa được xuất bản hoặc bạn không có quyền truy cập.'));
  }

  const canViewContent = isOwnerOrAdmin
    || Boolean(req.user && await Enrollment.exists({ student: req.user._id, course: id }));

  res.status(200).json({
    success: true,
    data: canViewContent ? course.toJSON() : toPreview(course)
  });
});

// @desc    Lấy danh sách khóa học của chính giáo viên đăng nhập
// @route   GET /api/courses/mine
// @access  Private/Teacher
export const getMyCourses = asyncHandler(async (req, res, next) => {
  const courses = await Course.find({ teacher: req.user._id })
    .populate('category', 'name')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: courses.length,
    data: courses
  });
});

// @desc    Tạo khóa học mới (Teacher)
// @route   POST /api/courses
// @access  Private/Teacher
export const createCourse = asyncHandler(async (req, res, next) => {
  const { title, description, category, isPublished } = req.body;

  const course = await Course.create({
    title,
    description,
    category,
    teacher: req.user._id,
    isPublished: isPublished !== undefined ? isPublished : true
  });

  const populatedCourse = await Course.findById(course._id)
    .populate('category', 'name')
    .populate('teacher', 'name email');

  res.status(201).json({
    success: true,
    message: 'Tạo khóa học thành công',
    data: populatedCourse
  });
});

// @desc    Cập nhật khóa học (Teacher - chỉ được sửa của mình, trả 403 nếu của teacher khác)
// @route   PUT /api/courses/:id
// @access  Private/Teacher
export const updateCourse = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { title, description, category, isPublished } = req.body;

  const course = await Course.findById(id);
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền chỉnh sửa khóa học của giáo viên khác.'));
  }

  if (title) course.title = title;
  if (description) course.description = description;
  if (category) course.category = category;
  if (isPublished !== undefined) course.isPublished = isPublished;

  await course.save();

  const updated = await Course.findById(course._id)
    .populate('category', 'name')
    .populate('teacher', 'name email');

  res.status(200).json({
    success: true,
    message: 'Cập nhật khóa học thành công',
    data: updated
  });
});

// @desc    Xóa khóa học (Teacher chủ khóa hoặc Admin)
// @route   DELETE /api/courses/:id
// @access  Private/Teacher & Admin
export const deleteCourse = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const course = await Course.findById(id);
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền xóa khóa học của giáo viên khác.'));
  }

  await deleteAssignmentsCascade({ course: course._id });
  await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();
  course.documents.forEach((doc) => deleteStoredUpload(doc.filePath));

  res.status(200).json({
    success: true,
    message: 'Xóa khóa học thành công'
  });
});

// @desc    Ẩn/Hiện (Publish/Unpublish) khóa học
// @route   PATCH /api/courses/:id/publish
// @access  Private/Teacher & Admin
export const togglePublishCourse = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const course = await Course.findById(id);
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền thay đổi trạng thái khóa học này.'));
  }

  course.isPublished = !course.isPublished;
  await course.save();

  res.status(200).json({
    success: true,
    message: `Trạng thái khóa học: ${course.isPublished ? 'Published' : 'Unpublished'}`,
    data: course
  });
});

// @desc    Thêm tài liệu vào khóa học
// @route   POST /api/courses/:id/documents
// @access  Private/Teacher
export const addDocument = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { title, type, url, content } = req.body;

  const course = await Course.findById(id);
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền thêm tài liệu vào khóa học này.'));
  }

  let filePath = '';
  if (type === 'pdf') {
    if (req.file) {
      filePath = req.file.path;
    } else {
      return next(new ApiError(400, 'Vui lòng upload file PDF cho loại tài liệu này.'));
    }
  }

  course.documents.push({
    title,
    type,
    url: url || '',
    filePath,
    content: content || ''
  });

  await course.save();

  res.status(201).json({
    success: true,
    message: 'Thêm tài liệu thành công',
    data: course
  });
});

// @desc    Cập nhật tài liệu
// @route   PUT /api/courses/:id/documents/:docId
// @access  Private/Teacher
export const updateDocument = asyncHandler(async (req, res, next) => {
  const { id, docId } = req.params;
  const { title, type, url, content } = req.body;

  const course = await Course.findById(id);
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền chỉnh sửa tài liệu.'));
  }

  const doc = course.documents.id(docId);
  if (!doc) {
    return next(new ApiError(404, 'Không tìm thấy tài liệu.'));
  }

  if (title) doc.title = title;
  if (type) doc.type = type;
  if (url !== undefined) doc.url = url;
  if (content !== undefined) doc.content = content;

  if (type === 'pdf' && req.file) {
    if (doc.filePath && fs.existsSync(doc.filePath)) {
      try { fs.unlinkSync(doc.filePath); } catch (e) {}
    }
    doc.filePath = req.file.path;
  }

  await course.save();

  res.status(200).json({
    success: true,
    message: 'Cập nhật tài liệu thành công',
    data: course
  });
});

// @desc    Xóa tài liệu
// @route   DELETE /api/courses/:id/documents/:docId
// @access  Private/Teacher
export const deleteDocument = asyncHandler(async (req, res, next) => {
  const { id, docId } = req.params;

  const course = await Course.findById(id);
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền xóa tài liệu.'));
  }

  const doc = course.documents.id(docId);
  if (!doc) {
    return next(new ApiError(404, 'Không tìm thấy tài liệu.'));
  }

  if (doc.filePath && fs.existsSync(doc.filePath)) {
    try { fs.unlinkSync(doc.filePath); } catch (e) {}
  }

  doc.deleteOne();
  await course.save();

  res.status(200).json({
    success: true,
    message: 'Xóa tài liệu thành công',
    data: course
  });
});

// @desc    Tải xuống file tài liệu PDF có kiểm tra quyền (Student đã ghi danh hoặc Teacher chủ khóa)
// @route   GET /api/courses/:id/documents/:docId/download
// @access  Private
export const downloadDocumentFile = asyncHandler(async (req, res, next) => {
  const { id, docId } = req.params;

  const course = await Course.findById(id);
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  const doc = course.documents.id(docId);
  if (!doc || !doc.filePath) {
    return next(new ApiError(404, 'Không tìm thấy file tài liệu.'));
  }

  const isTeacherOrAdmin =
    req.user.role === 'admin' || course.teacher.toString() === req.user._id.toString();

  if (!isTeacherOrAdmin) {
    const isEnrolled = await Enrollment.findOne({ student: req.user._id, course: id });
    if (!isEnrolled) {
      return next(new ApiError(403, 'Bạn chưa ghi danh vào khóa học này nên không thể tải tài liệu.'));
    }
  }

  const absolutePath = path.resolve(doc.filePath);
  if (!fs.existsSync(absolutePath)) {
    return next(new ApiError(404, 'File không tồn tại trên hệ thống lưu trữ.'));
  }

  res.download(absolutePath);
});

import User from '../models/User.js';
import Course from '../models/Course.js';
import Assignment from '../models/Assignment.js';
import Enrollment from '../models/Enrollment.js';
import Submission from '../models/Submission.js';
import path from 'path';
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

// @desc    Tiến độ nộp bài theo sinh viên trên toàn hệ thống
// @route   GET /api/admin/assignment-progress
// @access  Private/Admin
export const getAssignmentProgress = asyncHandler(async (req, res) => {
  const assignments = await Assignment.find()
    .select('course title dueDate maxScore')
    .populate({
      path: 'course',
      select: 'title teacher',
      populate: { path: 'teacher', select: 'name' }
    })
    .sort({ dueDate: 1 });

  if (assignments.length === 0) {
    return res.status(200).json({ success: true, count: 0, data: [] });
  }

  const courseIds = [...new Set(assignments.filter(a => a.course).map(a => a.course._id.toString()))];
  const assignmentIds = assignments.map(a => a._id);
  const [enrollments, submissions] = await Promise.all([
    Enrollment.find({ course: { $in: courseIds } })
      .select('course student')
      .populate('student', 'name email'),
    Submission.find({ assignment: { $in: assignmentIds } })
      .select('assignment student submittedAt score fileName fileSize textContent')
      .select('+filePath')
  ]);

  const enrollmentsByCourse = new Map();
  enrollments.forEach((enrollment) => {
    if (!enrollment.student) return;
    const courseId = enrollment.course.toString();
    const list = enrollmentsByCourse.get(courseId) || [];
    list.push(enrollment);
    enrollmentsByCourse.set(courseId, list);
  });

  const submissionsByStudentAndAssignment = new Map(
    submissions.map((submission) => [
      `${submission.assignment.toString()}:${submission.student.toString()}`,
      submission
    ])
  );

  const data = assignments.flatMap((assignment) => {
    if (!assignment.course) return [];
    const courseId = assignment.course._id.toString();
    const classEnrollments = enrollmentsByCourse.get(courseId) || [];
    return classEnrollments.map((enrollment) => {
      const student = enrollment.student;
      const submission = submissionsByStudentAndAssignment.get(
        `${assignment._id.toString()}:${student._id.toString()}`
      );
      const isGraded = submission?.score !== null && submission?.score !== undefined;
      return {
        courseId,
        courseTitle: assignment.course.title,
        teacherName: assignment.course.teacher?.name || '',
        assignmentId: assignment._id,
        assignmentTitle: assignment.title,
        dueDate: assignment.dueDate,
        maxScore: assignment.maxScore,
        studentId: student._id,
        studentName: student.name,
        studentEmail: student.email,
        status: !submission ? 'not_submitted' : isGraded ? 'graded' : 'submitted',
        submissionId: submission?._id || null,
        submittedAt: submission?.submittedAt || null,
        score: submission?.score ?? null,
        fileName: submission?.fileName || (submission?.filePath ? `bai-nop${path.extname(submission.filePath)}` : ''),
        fileSize: submission?.fileSize || 0,
        hasFile: Boolean(submission?.filePath),
        hasTextAnswer: Boolean(submission?.textContent?.trim()),
        textContent: submission?.textContent || ''
      };
    });
  });

  res.status(200).json({ success: true, count: data.length, data });
});

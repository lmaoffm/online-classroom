import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Sinh viên ghi danh vào khóa học
// @route   POST /api/courses/:id/enroll
// @access  Private/Student
export const enrollCourse = asyncHandler(async (req, res, next) => {
  const { id: courseId } = req.params;
  const studentId = req.user._id;

  const course = await Course.findById(courseId);
  if (!course || !course.isPublished) {
    return next(new ApiError(404, 'Không tìm thấy khóa học hoặc khóa học chưa mở.'));
  }

  // Kiểm tra xem đã ghi danh chưa
  const existingEnrollment = await Enrollment.findOne({ student: studentId, course: courseId });
  if (existingEnrollment) {
    return next(new ApiError(409, 'Bạn đã ghi danh vào khóa học này rồi.'));
  }

  const enrollment = await Enrollment.create({
    student: studentId,
    course: courseId
  });

  res.status(201).json({
    success: true,
    message: 'Ghi danh khóa học thành công',
    data: enrollment
  });
});

// @desc    Sinh viên hủy ghi danh khóa học
// @route   DELETE /api/courses/:id/enroll
// @access  Private/Student
export const unenrollCourse = asyncHandler(async (req, res, next) => {
  const { id: courseId } = req.params;
  const studentId = req.user._id;

  const enrollment = await Enrollment.findOne({ student: studentId, course: courseId });
  if (!enrollment) {
    return next(new ApiError(404, 'Bạn chưa ghi danh vào khóa học này.'));
  }

  await enrollment.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Hủy ghi danh thành công'
  });
});

// @desc    Xem danh sách khóa học của tôi (Student) kèm tiến trình: số bài tập đã nộp / tổng số bài tập (tính ở backend)
// @route   GET /api/enrollments/mine
// @access  Private/Student
export const getMyEnrollments = asyncHandler(async (req, res, next) => {
  const studentId = req.user._id;

  const enrollments = await Enrollment.find({ student: studentId })
    .populate({
      path: 'course',
      populate: [
        { path: 'category', select: 'name' },
        { path: 'teacher', select: 'name email' }
      ]
    })
    .sort({ enrolledAt: -1 });

  // Tính toán tiến trình cho từng khóa học
  const result = await Promise.all(
    enrollments.map(async (item) => {
      if (!item.course) return null;
      const courseId = item.course._id;

      // Tổng số bài tập trong khóa học
      const totalAssignments = await Assignment.countDocuments({ course: courseId });

      // Số bài tập sinh viên đã nộp trong khóa học này
      const assignmentsInCourse = await Assignment.find({ course: courseId }).select('_id');
      const assignmentIds = assignmentsInCourse.map((a) => a._id);

      const submittedCount = await Submission.countDocuments({
        student: studentId,
        assignment: { $in: assignmentIds }
      });

      return {
        _id: item._id,
        enrolledAt: item.enrolledAt,
        course: item.course,
        progress: {
          totalAssignments,
          submittedCount,
          percent: totalAssignments > 0 ? Math.round((submittedCount / totalAssignments) * 100) : 100
        }
      };
    })
  );

  res.status(200).json({
    success: true,
    count: result.filter(Boolean).length,
    data: result.filter(Boolean)
  });
});

// @desc    Giáo viên xem danh sách sinh viên đã ghi danh khóa học của mình
// @route   GET /api/courses/:id/students
// @access  Private/Teacher
export const getCourseStudents = asyncHandler(async (req, res, next) => {
  const { id: courseId } = req.params;

  const course = await Course.findById(courseId);
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền xem danh sách sinh viên của khóa học này.'));
  }

  const enrollments = await Enrollment.find({ course: courseId })
    .populate('student', 'name email createdAt')
    .sort({ enrolledAt: -1 });

  const students = enrollments.map((e) => ({
    enrollmentId: e._id,
    enrolledAt: e.enrolledAt,
    student: e.student
  }));

  res.status(200).json({
    success: true,
    count: students.length,
    data: students
  });
});

import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Thống kê điểm số & tỷ lệ chấm bài theo từng bài tập trong khóa học (Teacher chủ khóa hoặc Admin)
// @route   GET /api/courses/:id/stats
// @access  Private/Teacher
export const getCourseStats = asyncHandler(async (req, res, next) => {
  const { id: courseId } = req.params;

  const course = await Course.findById(courseId);
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền xem thống kê của khóa học này.'));
  }

  const [assignments, totalStudents] = await Promise.all([
    Assignment.find({ course: courseId }).sort({ dueDate: 1 }),
    Enrollment.countDocuments({ course: courseId })
  ]);

  const perAssignment = await Promise.all(
    assignments.map(async (a) => {
      const submissions = await Submission.find({ assignment: a._id }).select('score');
      const gradedSubmissions = submissions.filter((s) => s.score !== null && s.score !== undefined);
      const averageScore = gradedSubmissions.length > 0
        ? Math.round((gradedSubmissions.reduce((sum, s) => sum + s.score, 0) / gradedSubmissions.length) * 10) / 10
        : null;

      return {
        assignmentId: a._id,
        title: a.title,
        maxScore: a.maxScore,
        submittedCount: submissions.length,
        gradedCount: gradedSubmissions.length,
        averageScore
      };
    })
  );

  const totalGraded = perAssignment.reduce((sum, a) => sum + a.gradedCount, 0);
  const totalSubmitted = perAssignment.reduce((sum, a) => sum + a.submittedCount, 0);

  res.status(200).json({
    success: true,
    data: {
      totalStudents,
      totalAssignments: assignments.length,
      totalSubmitted,
      totalGraded,
      perAssignment
    }
  });
});

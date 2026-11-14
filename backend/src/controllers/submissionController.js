import Submission from '../models/Submission.js';
import Assignment from '../models/Assignment.js';
import Enrollment from '../models/Enrollment.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import fs from 'fs';

// @desc    Sinh viên nộp bài tập (upload file hoặc text). Cho nộp lại (ghi đè) nếu chưa được chấm điểm và chưa quá hạn. Quá hạn từ chối 400.
// @route   POST /api/assignments/:id/submit
// @access  Private/Student
export const submitAssignment = asyncHandler(async (req, res, next) => {
  const { id: assignmentId } = req.params;
  const { textContent } = req.body;
  const studentId = req.user._id;

  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) {
    return next(new ApiError(404, 'Không tìm thấy bài tập.'));
  }

  // Kiểm tra xem sinh viên đã ghi danh vào khóa học này chưa
  const isEnrolled = await Enrollment.findOne({ student: studentId, course: assignment.course });
  if (!isEnrolled) {
    return next(new ApiError(403, 'Bạn chưa ghi danh vào khóa học này nên không thể nộp bài.'));
  }

  // Kiểm tra hạn nộp
  const now = new Date();
  if (now > new Date(assignment.dueDate)) {
    return next(new ApiError(400, 'Đã quá hạn nộp bài tập này. Không thể nộp thêm hoặc nộp lại.'));
  }

  let filePath = '';
  if (req.file) {
    filePath = req.file.path;
  }

  if (!textContent && !filePath) {
    return next(new ApiError(400, 'Vui lòng cung cấp nội dung văn bản hoặc upload file bài nộp.'));
  }

  // Kiểm tra xem đã có bài nộp trước đó chưa
  let submission = await Submission.findOne({ assignment: assignmentId, student: studentId });

  if (submission) {
    // Nếu đã được chấm điểm rồi thì không cho nộp lại
    if (submission.score !== null) {
      return next(new ApiError(400, 'Bài tập của bạn đã được chấm điểm, không thể nộp lại.'));
    }

    // Ghi đè bài nộp cũ, xóa file cũ nếu có file mới
    if (filePath && submission.filePath && fs.existsSync(submission.filePath)) {
      try { fs.unlinkSync(submission.filePath); } catch (e) {}
    }

    submission.textContent = textContent !== undefined ? textContent : submission.textContent;
    if (filePath) submission.filePath = filePath;
    submission.submittedAt = Date.now();
    await submission.save();
  } else {
    submission = await Submission.create({
      assignment: assignmentId,
      student: studentId,
      textContent: textContent || '',
      filePath,
      submittedAt: Date.now()
    });
  }

  res.status(200).json({
    success: true,
    message: 'Nộp bài tập thành công',
    data: submission
  });
});

// @desc    Giáo viên xem danh sách bài nộp của một bài tập
// @route   GET /api/assignments/:id/submissions
// @access  Private/Teacher
export const getAssignmentSubmissions = asyncHandler(async (req, res, next) => {
  const { id: assignmentId } = req.params;

  const assignment = await Assignment.findById(assignmentId).populate('course');
  if (!assignment) {
    return next(new ApiError(404, 'Không tìm thấy bài tập.'));
  }

  const course = assignment.course;
  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền xem bài nộp của bài tập này.'));
  }

  const submissions = await Submission.find({ assignment: assignmentId })
    .populate('student', 'name email')
    .sort({ submittedAt: -1 });

  res.status(200).json({
    success: true,
    count: submissions.length,
    data: submissions
  });
});

// @desc    Giáo viên chấm điểm bài nộp (0 đến maxScore) kèm nhận xét
// @route   PATCH /api/submissions/:id/grade
// @access  Private/Teacher
export const gradeSubmission = asyncHandler(async (req, res, next) => {
  const { id: submissionId } = req.params;
  const { score, feedback } = req.body;

  const submission = await Submission.findById(submissionId).populate({
    path: 'assignment',
    populate: { path: 'course' }
  });

  if (!submission) {
    return next(new ApiError(404, 'Không tìm thấy bài nộp.'));
  }

  const course = submission.assignment.course;
  if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bạn không có quyền chấm điểm bài nộp này.'));
  }

  const maxScore = submission.assignment.maxScore;
  if (score < 0 || score > maxScore) {
    return next(new ApiError(400, `Điểm số phải nằm trong khoảng từ 0 đến ${maxScore}.`));
  }

  submission.score = score;
  submission.feedback = feedback !== undefined ? feedback : submission.feedback;
  submission.gradedAt = Date.now();
  await submission.save();

  res.status(200).json({
    success: true,
    message: 'Chấm điểm bài nộp thành công',
    data: submission
  });
});

// @desc    Sinh viên xem điểm và nhận xét của mình
// @route   GET /api/submissions/mine
// @access  Private/Student
export const getMySubmissions = asyncHandler(async (req, res, next) => {
  const studentId = req.user._id;

  const submissions = await Submission.find({ student: studentId })
    .populate({
      path: 'assignment',
      populate: { path: 'course', select: 'title' }
    })
    .sort({ submittedAt: -1 });

  res.status(200).json({
    success: true,
    count: submissions.length,
    data: submissions
  });
});

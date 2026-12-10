import Submission from '../models/Submission.js';
import Assignment from '../models/Assignment.js';
import Enrollment from '../models/Enrollment.js';
import Notification from '../models/Notification.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import path from 'path';
import { deleteStoredUpload, getUploadMimeType, sendStoredUpload } from '../utils/fileStorage.js';

// @desc    Sinh viên nộp bài tập (upload file hoặc text). Cho nộp lại (ghi đè) nếu chưa được chấm điểm và chưa quá hạn. Quá hạn từ chối 400.
// @route   POST /api/assignments/:id/submit
// @access  Private/Student
export const submitAssignment = asyncHandler(async (req, res, next) => {
  const { id: assignmentId } = req.params;
  const { textContent } = req.body;
  const studentId = req.user._id;
  const reject = (error) => {
    deleteStoredUpload(req.file?.path);
    return next(error);
  };

  const assignment = await Assignment.findById(assignmentId).populate('course', 'teacher title');
  if (!assignment) {
    return reject(new ApiError(404, 'Không tìm thấy bài tập.'));
  }

  // Kiểm tra xem sinh viên đã ghi danh vào khóa học này chưa
  const isEnrolled = await Enrollment.findOne({ student: studentId, course: assignment.course._id });
  if (!isEnrolled) {
    return reject(new ApiError(403, 'Bạn chưa ghi danh vào khóa học này nên không thể nộp bài.'));
  }

  // Kiểm tra hạn nộp
  const now = new Date();
  if (now > new Date(assignment.dueDate)) {
    return reject(new ApiError(400, 'Đã quá hạn nộp bài tập này. Không thể nộp thêm hoặc nộp lại.'));
  }

  if (!String(textContent || '').trim() && !req.file) {
    return reject(new ApiError(400, 'Vui lòng nhập nội dung hoặc chọn tệp bài nộp.'));
  }

  let submission;
  let isFirstSubmission = false;

  try {
    submission = await Submission.findOne({ assignment: assignmentId, student: studentId }).select('+filePath');
    if (submission) {
      if (submission.score !== null) {
        return reject(new ApiError(400, 'Bài tập của bạn đã được chấm điểm, không thể nộp lại.'));
      }

      const previousFilePath = submission.filePath;
      submission.textContent = textContent !== undefined ? textContent : submission.textContent;
      if (req.file) {
        submission.filePath = req.file.path;
        submission.fileName = req.file.originalname;
        submission.fileMimeType = getUploadMimeType(req.file.originalname);
        submission.fileSize = req.file.size;
      }
      submission.submittedAt = Date.now();
      await submission.save();
      if (req.file && previousFilePath) deleteStoredUpload(previousFilePath);
    } else {
      isFirstSubmission = true;
      submission = await Submission.create({
        assignment: assignmentId,
        student: studentId,
        textContent: textContent || '',
        ...(req.file && {
          filePath: req.file.path,
          fileName: req.file.originalname,
          fileMimeType: getUploadMimeType(req.file.originalname),
          fileSize: req.file.size
        }),
        submittedAt: Date.now()
      });
    }
  } catch (error) {
    deleteStoredUpload(req.file?.path);
    return next(error);
  }

  // Thông báo cho giáo viên chủ khóa học khi có bài nộp mới (không chặn response nếu lỗi)
  try {
    await Notification.create({
      user: assignment.course.teacher,
      type: 'submission',
      message: `${req.user.name} đã ${isFirstSubmission ? 'nộp' : 'nộp lại'} bài tập "${assignment.title}"`,
      link: `/teacher/courses/${assignment.course._id}/manage`
    });
  } catch (e) {
    // Thông báo chỉ là tính năng phụ trợ, không làm gián đoạn luồng nộp bài chính nếu có lỗi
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

// @route   GET /api/submissions/:id/file
// @access  Private/Submission owner, assigned Teacher, or Admin
export const downloadSubmissionFile = asyncHandler(async (req, res, next) => {
  const submission = await Submission.findById(req.params.id)
    .select('+filePath')
    .populate({ path: 'assignment', populate: { path: 'course', select: 'teacher' } });
  if (!submission) return next(new ApiError(404, 'Không tìm thấy bài nộp.'));
  if (!submission.filePath) return next(new ApiError(404, 'Bài nộp này không có tệp đính kèm.'));

  const course = submission.assignment?.course;
  const isAdmin = req.user.role === 'admin';
  const isTeacher = req.user.role === 'teacher'
    && course?.teacher?.toString() === req.user._id.toString();
  const isOwner = req.user.role === 'student'
    && submission.student.toString() === req.user._id.toString();
  if (!isAdmin && !isTeacher && !isOwner) {
    return next(new ApiError(403, 'Bạn không có quyền xem tệp bài nộp này.'));
  }

  return sendStoredUpload(res, next, submission.filePath, submission.fileName || path.basename(submission.filePath));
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

  // Thông báo cho sinh viên khi bài nộp được chấm điểm (không chặn response nếu lỗi)
  try {
    await Notification.create({
      user: submission.student,
      type: 'grade',
      message: `Bài tập "${submission.assignment.title}" của bạn đã được chấm: ${submission.score}/${maxScore} điểm`,
      link: `/student/courses/${course._id}/learn`
    });
  } catch (e) {
    // Thông báo chỉ là tính năng phụ trợ, không làm gián đoạn luồng chấm điểm chính nếu có lỗi
  }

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

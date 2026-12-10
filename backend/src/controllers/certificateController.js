import path from 'path';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FONT_REGULAR = path.resolve(__dirname, '../assets/fonts/Arial.ttf');
const FONT_BOLD = path.resolve(__dirname, '../assets/fonts/Arial-Bold.ttf');

// @desc    Tạo & tải chứng chỉ hoàn thành khóa học (PDF) khi sinh viên đã nộp đủ 100% bài tập
// @route   GET /api/courses/:id/certificate
// @access  Private/Student
export const getCourseCertificate = asyncHandler(async (req, res, next) => {
  const { id: courseId } = req.params;
  const studentId = req.user._id;

  const course = await Course.findById(courseId).populate('teacher', 'name');
  if (!course) {
    return next(new ApiError(404, 'Không tìm thấy khóa học.'));
  }

  const enrollment = await Enrollment.findOne({ student: studentId, course: courseId });
  if (!enrollment) {
    return next(new ApiError(403, 'Bạn chưa ghi danh vào khóa học này.'));
  }

  const assignments = await Assignment.find({ course: courseId }).select('_id');
  const totalAssignments = assignments.length;

  if (totalAssignments === 0) {
    return next(new ApiError(400, 'Khóa học này chưa có bài tập nào nên chưa thể cấp chứng chỉ.'));
  }

  const assignmentIds = assignments.map((a) => a._id);
  const submittedCount = await Submission.countDocuments({
    student: studentId,
    assignment: { $in: assignmentIds }
  });

  if (submittedCount < totalAssignments) {
    return next(new ApiError(400, `Bạn mới hoàn thành ${submittedCount}/${totalAssignments} bài tập. Cần nộp đủ 100% để nhận chứng chỉ.`));
  }

  const doc = new PDFDocument({ layout: 'landscape', size: 'A4', margin: 0 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="chung-chi-hoan-thanh.pdf"`);

  doc.pipe(res);

  doc.registerFont('VN-Regular', FONT_REGULAR);
  doc.registerFont('VN-Bold', FONT_BOLD);

  const { width, height } = doc.page;

  // Khung viền trang trí
  doc.rect(24, 24, width - 48, height - 48).lineWidth(2).strokeColor('#4338ca').stroke();
  doc.rect(34, 34, width - 68, height - 68).lineWidth(0.75).strokeColor('#a5b4fc').stroke();

  doc
    .font('VN-Bold')
    .fontSize(14)
    .fillColor('#6366f1')
    .text('ONLINE CLASSROOM', 0, 80, { align: 'center' });

  doc
    .font('VN-Bold')
    .fontSize(34)
    .fillColor('#1e293b')
    .text('CHỨNG CHỈ HOÀN THÀNH KHÓA HỌC', 0, 115, { align: 'center' });

  doc
    .font('VN-Regular')
    .fontSize(14)
    .fillColor('#475569')
    .text('Chứng nhận', 0, 190, { align: 'center' });

  doc
    .font('VN-Bold')
    .fontSize(30)
    .fillColor('#4338ca')
    .text(req.user.name, 0, 215, { align: 'center' });

  doc
    .font('VN-Regular')
    .fontSize(14)
    .fillColor('#475569')
    .text('đã hoàn thành xuất sắc toàn bộ bài tập của khóa học', 0, 262, { align: 'center' });

  doc
    .font('VN-Bold')
    .fontSize(22)
    .fillColor('#1e293b')
    .text(`"${course.title}"`, 60, 292, { align: 'center', width: width - 120 });

  const dateStr = new Date().toLocaleDateString('vi-VN');
  doc
    .font('VN-Regular')
    .fontSize(12)
    .fillColor('#64748b')
    .text(`Ngày cấp: ${dateStr}  •  Giảng viên phụ trách: ${course.teacher?.name || 'N/A'}`, 0, height - 110, { align: 'center' });

  doc
    .font('VN-Regular')
    .fontSize(9)
    .fillColor('#94a3b8')
    .text(`Mã chứng chỉ xác thực: ${course._id}-${studentId}`, 0, height - 70, { align: 'center' });

  doc.end();
});

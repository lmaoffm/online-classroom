import express from 'express';
import { body } from 'express-validator';
import {
  getCourseAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment
} from '../controllers/assignmentController.js';
import { protect } from '../middleware/auth.js';
import { role } from '../middleware/role.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.get('/courses/:id/assignments', protect, getCourseAssignments);

router.post(
  '/courses/:id/assignments',
  protect,
  role('teacher', 'admin'),
  [
    body('title', 'Tiêu đề bài tập là bắt buộc').notEmpty().trim(),
    body('description', 'Mô tả bài tập là bắt buộc').notEmpty().trim(),
    body('dueDate', 'Hạn nộp bài là bắt buộc và phải là định dạng ngày hợp lệ').isISO8601()
  ],
  validate,
  createAssignment
);

router.put(
  '/assignments/:id',
  protect,
  role('teacher', 'admin'),
  [
    body('dueDate', 'Hạn nộp không hợp lệ').optional().isISO8601()
  ],
  validate,
  updateAssignment
);

router.delete('/assignments/:id', protect, role('teacher', 'admin'), deleteAssignment);

export default router;

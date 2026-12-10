import express from 'express';
import { body } from 'express-validator';
import {
  submitAssignment,
  getAssignmentSubmissions,
  downloadSubmissionFile,
  gradeSubmission,
  getMySubmissions
} from '../controllers/submissionController.js';
import { protect } from '../middleware/auth.js';
import { role } from '../middleware/role.js';
import { assignmentUpload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/assignments/:id/submit',
  protect,
  role('student'),
  assignmentUpload.single('file'),
  submitAssignment
);

router.get('/assignments/:id/submissions', protect, role('teacher', 'admin'), getAssignmentSubmissions);
router.get('/submissions/:id/file', protect, role('teacher', 'admin', 'student'), downloadSubmissionFile);

router.patch(
  '/submissions/:id/grade',
  protect,
  role('teacher', 'admin'),
  [body('score', 'Điểm số là bắt buộc và phải là số').isNumeric()],
  validate,
  gradeSubmission
);

router.get('/submissions/mine', protect, role('student'), getMySubmissions);

export default router;

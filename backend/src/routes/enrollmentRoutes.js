import express from 'express';
import {
  enrollCourse,
  unenrollCourse,
  getMyEnrollments,
  getCourseStudents
} from '../controllers/enrollmentController.js';
import { protect } from '../middleware/auth.js';
import { role } from '../middleware/role.js';

const router = express.Router();

router.post('/courses/:id/enroll', protect, role('student'), enrollCourse);
router.delete('/courses/:id/enroll', protect, role('student'), unenrollCourse);
router.get('/enrollments/mine', protect, role('student'), getMyEnrollments);
router.get('/courses/:id/students', protect, role('teacher', 'admin'), getCourseStudents);

export default router;

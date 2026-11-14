import express from 'express';
import {
  getUsers,
  toggleUserStatus,
  getAdminCourses
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { role } from '../middleware/role.js';

const router = express.Router();

router.get('/users', protect, role('admin'), getUsers);
router.patch('/users/:id/status', protect, role('admin'), toggleUserStatus);
router.get('/courses', protect, role('admin'), getAdminCourses);

export default router;

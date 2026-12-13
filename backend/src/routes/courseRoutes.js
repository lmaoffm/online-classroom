import express from 'express';
import { body } from 'express-validator';
import {
  getCourses,
  getCourseById,
  getMyCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  togglePublishCourse,
  addDocument,
  updateDocument,
  deleteDocument,
  downloadDocumentFile
} from '../controllers/courseController.js';
import { getCourseStats } from '../controllers/statsController.js';
import { getCourseCertificate } from '../controllers/certificateController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { role } from '../middleware/role.js';
import { upload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.get('/', getCourses);
router.get('/mine', protect, role('teacher', 'admin'), getMyCourses);
router.get('/:id', optionalAuth, getCourseById);
router.get('/:id/documents/:docId/download', protect, downloadDocumentFile);
router.get('/:id/stats', protect, role('teacher', 'admin'), getCourseStats);
router.get('/:id/certificate', protect, role('student'), getCourseCertificate);

router.post(
  '/',
  protect,
  role('teacher', 'admin'),
  [
    body('title', 'Tiêu đề khóa học là bắt buộc').notEmpty().trim(),
    body('description', 'Mô tả khóa học là bắt buộc').notEmpty().trim(),
    body('category', 'Danh mục khóa học là bắt buộc').isMongoId()
  ],
  validate,
  createCourse
);

router.put(
  '/:id',
  protect,
  role('teacher', 'admin'),
  [
    body('title', 'Tiêu đề khóa học là bắt buộc').optional().notEmpty().trim(),
    body('description', 'Mô tả khóa học là bắt buộc').optional().notEmpty().trim(),
    body('category', 'Danh mục không hợp lệ').optional().isMongoId()
  ],
  validate,
  updateCourse
);

router.delete('/:id', protect, role('teacher', 'admin'), deleteCourse);
router.patch('/:id/publish', protect, role('teacher', 'admin'), togglePublishCourse);

// Documents routes
router.post(
  '/:id/documents',
  protect,
  role('teacher', 'admin'),
  upload.single('file'),
  [
    body('title', 'Tiêu đề tài liệu là bắt buộc').notEmpty().trim(),
    body('type', 'Loại tài liệu phải là pdf, video hoặc reading').isIn(['pdf', 'video', 'reading'])
  ],
  validate,
  addDocument
);

router.put(
  '/:id/documents/:docId',
  protect,
  role('teacher', 'admin'),
  upload.single('file'),
  [
    body('type', 'Loại tài liệu không hợp lệ').optional().isIn(['pdf', 'video', 'reading'])
  ],
  validate,
  updateDocument
);

router.delete('/:id/documents/:docId', protect, role('teacher', 'admin'), deleteDocument);

export default router;

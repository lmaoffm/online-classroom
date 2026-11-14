import express from 'express';
import { body } from 'express-validator';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { protect } from '../middleware/auth.js';
import { role } from '../middleware/role.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.get('/', getCategories);

router.post(
  '/',
  protect,
  role('admin'),
  [body('name', 'Tên danh mục là bắt buộc').notEmpty().trim()],
  validate,
  createCategory
);

router.put(
  '/:id',
  protect,
  role('admin'),
  [body('name', 'Tên danh mục là bắt buộc').optional().notEmpty().trim()],
  validate,
  updateCategory
);

router.delete('/:id', protect, role('admin'), deleteCategory);

export default router;

import Category from '../models/Category.js';
import Course from '../models/Course.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Lấy danh sách tất cả danh mục (Public)
// @route   GET /api/categories
// @access  Public
export const getCategories = asyncHandler(async (req, res, next) => {
  const categories = await Category.find().sort({ name: 1 });
  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories
  });
});

// @desc    Tạo danh mục mới (Admin)
// @route   POST /api/categories
// @access  Private/Admin
export const createCategory = asyncHandler(async (req, res, next) => {
  const { name, description } = req.body;

  const existingCategory = await Category.findOne({ name });
  if (existingCategory) {
    return next(new ApiError(409, 'Danh mục với tên này đã tồn tại.'));
  }

  const category = await Category.create({ name, description });

  res.status(201).json({
    success: true,
    message: 'Tạo danh mục thành công',
    data: category
  });
});

// @desc    Cập nhật danh mục (Admin)
// @route   PUT /api/categories/:id
// @access  Private/Admin
export const updateCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name, description } = req.body;

  const category = await Category.findById(id);
  if (!category) {
    return next(new ApiError(404, 'Không tìm thấy danh mục.'));
  }

  if (name && name !== category.name) {
    const existing = await Category.findOne({ name });
    if (existing) {
      return next(new ApiError(409, 'Tên danh mục đã tồn tại.'));
    }
    category.name = name;
  }

  if (description !== undefined) {
    category.description = description;
  }

  await category.save();

  res.status(200).json({
    success: true,
    message: 'Cập nhật danh mục thành công',
    data: category
  });
});

// @desc    Xóa danh mục (Admin - Không cho xóa danh mục đang có khóa học -> trả 409)
// @route   DELETE /api/categories/:id
// @access  Private/Admin
export const deleteCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const category = await Category.findById(id);
  if (!category) {
    return next(new ApiError(404, 'Không tìm thấy danh mục.'));
  }

  // Kiểm tra xem có khóa học nào thuộc danh mục này không
  const coursesCount = await Course.countDocuments({ category: id });
  if (coursesCount > 0) {
    return next(
      new ApiError(
        409,
        `Không thể xóa danh mục này vì đang có ${coursesCount} khóa học liên kết. Vui lòng xóa hoặc chuyển khóa học trước.`
      )
    );
  }

  await category.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Xóa danh mục thành công'
  });
});

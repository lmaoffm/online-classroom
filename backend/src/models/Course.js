import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Vui lòng cung cấp tiêu đề tài liệu'],
    trim: true
  },
  type: {
    type: String,
    enum: ['pdf', 'video', 'reading'],
    required: [true, 'Vui lòng chọn loại tài liệu']
  },
  url: {
    type: String,
    trim: true,
    default: ''
  },
  filePath: {
    type: String,
    trim: true,
    default: ''
  },
  content: {
    type: String,
    default: ''
  }
});

// Đường dẫn vật lý chỉ dùng phía server, không bao giờ trả về qua API
documentSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.filePath;
    return ret;
  }
});

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Vui lòng cung cấp tiêu đề khóa học'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Vui lòng cung cấp mô tả khóa học'],
      trim: true
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Vui lòng chọn danh mục khóa học']
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Vui lòng xác định giáo viên phụ trách']
    },
    isPublished: {
      type: Boolean,
      default: true
    },
    documents: [documentSchema]
  },
  {
    timestamps: true
  }
);

// Thêm index tối ưu truy vấn theo teacher và category
courseSchema.index({ teacher: 1 });
courseSchema.index({ category: 1 });
courseSchema.index({ isPublished: 1 });

const Course = mongoose.model('Course', courseSchema);
export default Course;

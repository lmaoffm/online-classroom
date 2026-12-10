import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Vui lòng cung cấp tiêu đề bài tập'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Vui lòng cung cấp mô tả bài tập'],
      trim: true
    },
    dueDate: {
      type: Date,
      required: [true, 'Vui lòng cung cấp hạn nộp bài']
    },
    maxScore: {
      type: Number,
      default: 100,
      min: [1, 'Điểm tối đa phải lớn hơn 0']
    },
    attachmentPath: {
      type: String,
      default: '',
      select: false
    },
    attachmentName: {
      type: String,
      default: ''
    },
    attachmentMimeType: {
      type: String,
      default: ''
    },
    attachmentSize: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

assignmentSchema.index({ course: 1 });
assignmentSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.attachmentPath;
    return ret;
  }
});

const Assignment = mongoose.model('Assignment', assignmentSchema);
export default Assignment;

import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    textContent: {
      type: String,
      default: ''
    },
    filePath: {
      type: String,
      default: '',
      select: false
    },
    fileName: {
      type: String,
      default: ''
    },
    fileMimeType: {
      type: String,
      default: ''
    },
    fileSize: {
      type: Number,
      default: 0
    },
    submittedAt: {
      type: Date,
      default: Date.now
    },
    score: {
      type: Number,
      default: null
    },
    feedback: {
      type: String,
      default: ''
    },
    gradedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Unique compound index: mỗi sinh viên chỉ có 1 bài nộp cho mỗi bài tập (cho phép nộp lại bằng cách cập nhật bản ghi này)
submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });
submissionSchema.index({ student: 1 });
submissionSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.filePath;
    return ret;
  }
});

const Submission = mongoose.model('Submission', submissionSchema);
export default Submission;

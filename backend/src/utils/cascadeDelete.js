import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import { deleteStoredUpload } from './fileStorage.js';

// Xóa bài tập khớp điều kiện cùng toàn bộ bài nộp và tệp đính kèm của chúng
export const deleteAssignmentsCascade = async (filter) => {
  const assignments = await Assignment.find(filter).select('+attachmentPath');
  const ids = assignments.map((a) => a._id);
  const submissions = await Submission.find({ assignment: { $in: ids } }).select('+filePath');

  await Submission.deleteMany({ assignment: { $in: ids } });
  await Assignment.deleteMany({ _id: { $in: ids } });

  submissions.forEach((s) => deleteStoredUpload(s.filePath));
  assignments.forEach((a) => deleteStoredUpload(a.attachmentPath));
};

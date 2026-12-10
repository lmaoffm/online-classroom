import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';
import { deleteStoredUpload } from '../utils/fileStorage.js';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => err.msg).join('. ');
    if (req.file?.path) deleteStoredUpload(req.file.path);
    return next(new ApiError(400, errorMessages));
  }
  next();
};

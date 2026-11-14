import ApiError from '../utils/ApiError.js';

export const role = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'Bạn không có quyền thực hiện hành động này.'));
    }
    next();
  };
};

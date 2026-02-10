import ApiError from "../utils/ApiError.js";

const roleCheck = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required', 'UNAUTHORIZED'));
    }

    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden('Access denied: insufficient permissions', 'INSUFFICIENT_PERMISSIONS'));
    }

    next();
  };
};

export default roleCheck;

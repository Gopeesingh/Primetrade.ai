import { ApiError } from '../utils/ApiError.js';

export const errorHandler = (err, req, res, next) => {
  // Default error
  let error = err;

  // If not an ApiError, convert to ApiError
  if (!(error instanceof ApiError)) {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    error = new ApiError(statusCode, message);
  }

  // Send error response
  return res.status(error.statusCode).json({
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors || [],
    success: error.success,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
  });
};
import { ApiError } from "../utils/apiError.js";
import { env } from "../config/env.js";

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, "NOT_FOUND"));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let code = err.code || "INTERNAL_ERROR";
  let errors = err.errors || [];

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
    code = "INVALID_ID";
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Duplicate field value";
    code = "DUPLICATE_KEY";
  } else if (err.name === "ValidationError") {
    statusCode = 422;
    message = "Validation failed";
    code = "VALIDATION_ERROR";
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  }

  const response = {
    success: false,
    message: env.nodeEnv === "production" && statusCode === 500 ? "Internal server error" : message,
    code,
  };

  if (errors.length > 0) {
    response.errors = errors;
  }

  if (env.nodeEnv !== "production" && err.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
}

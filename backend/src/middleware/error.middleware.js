// src/middleware/error.middleware.js
// Global error handler — converts errors to standard JSON responses
// Never leaks stack traces, SQL, or internal paths to the client

const { sendError } = require("../utils/response");

const errorMiddleware = (err, req, res, next) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let errorCode = err.errorCode || "INTERNAL_SERVER_ERROR";
  let message = err.message || "An unexpected error occurred.";
  let details = err.details;

  // Prisma — unique constraint violation
  if (err.code === "P2002") {
    statusCode = 409;
    errorCode = "CONFLICT";
    const field = err.meta?.target?.[0] || "field";
    message = `A record with this ${field} already exists.`;
    details = undefined;
  }

  // Prisma — record not found
  if (err.code === "P2025") {
    statusCode = 404;
    errorCode = "NOT_FOUND";
    message = "The requested resource was not found.";
    details = undefined;
  }

  // Prisma — foreign key violation
  if (err.code === "P2003") {
    statusCode = 400;
    errorCode = "INVALID_REFERENCE";
    message = "Referenced resource does not exist.";
    details = undefined;
  }

  // JWT errors (fallback, normally caught in middleware)
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    errorCode = "INVALID_TOKEN";
    message = "Invalid authentication token.";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    errorCode = "TOKEN_EXPIRED";
    message = "Authentication token has expired. Please log in again.";
  }

  // Zod validation errors
  if (err.name === "ZodError") {
    statusCode = 400;
    errorCode = "VALIDATION_ERROR";
    message = "Request validation failed.";
    details = err.errors.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    }));
  }

  // Log unexpected server errors in dev
  if (statusCode === 500 || !err.isOperational) {
    console.error("💥 UNHANDLED ERROR:", err);
  }

  // Never expose internal details in production
  if (statusCode === 500 && process.env.NODE_ENV === "production") {
    message = "An unexpected error occurred. Please try again later.";
    details = undefined;
  }

  return sendError(res, errorCode, message, statusCode, details);
};

module.exports = errorMiddleware;

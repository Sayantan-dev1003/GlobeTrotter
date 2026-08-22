// src/utils/AppError.js
// Custom error class for operational errors

class AppError extends Error {
  /**
   * @param {string} message - Human-readable error message
   * @param {number} statusCode - HTTP status code
   * @param {string} [errorCode] - Machine-readable error code (e.g. TRIP_NOT_FOUND)
   * @param {Array} [details] - Validation error details
   */
  constructor(message, statusCode, errorCode = "ERROR", details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;

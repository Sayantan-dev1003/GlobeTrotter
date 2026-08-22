// src/middleware/admin.middleware.js
// Restricts access to ADMIN role only (must run after protect middleware)

const AppError = require("../utils/AppError");

/**
 * Restrict route to ADMIN role only
 * Must be used AFTER the protect middleware
 */
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "ADMIN") {
    return next(
      new AppError(
        "You do not have permission to perform this action.",
        403,
        "FORBIDDEN"
      )
    );
  }
  next();
};

module.exports = { adminOnly };

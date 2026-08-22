// src/middleware/auth.middleware.js
// Extracts and verifies JWT from HTTP-only cookie — attaches req.user

const { verifyToken } = require("../utils/token");
const AppError = require("../utils/AppError");
const prisma = require("../config/prisma");

/**
 * Protect route — requires valid auth cookie
 */
const protect = async (req, res, next) => {
  try {
    // 1. Get token from HTTP-only cookie
    const token = req.cookies?.access_token;

    if (!token) {
      return next(
        new AppError("Authentication required. Please log in.", 401, "UNAUTHORIZED")
      );
    }

    // 2. Verify JWT
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        return next(new AppError("Session expired. Please log in again.", 401, "TOKEN_EXPIRED"));
      }
      return next(new AppError("Invalid token. Please log in again.", 401, "INVALID_TOKEN"));
    }

    // 3. Check user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        role: true,
        is_active: true,
      },
    });

    if (!user) {
      return next(new AppError("User no longer exists.", 401, "USER_NOT_FOUND"));
    }

    if (!user.is_active) {
      return next(new AppError("Account is deactivated. Contact support.", 401, "ACCOUNT_INACTIVE"));
    }

    // 4. Attach user to request
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };

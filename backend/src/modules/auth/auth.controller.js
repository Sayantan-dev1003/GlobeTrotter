// src/modules/auth/auth.controller.js

const authService = require("./auth.service");
const { sendSuccess } = require("../../utils/response");
const { setTokenCookie, clearTokenCookie } = require("../../utils/token");

const signup = async (req, res, next) => {
  try {
    const { user, token } = await authService.signup(req.validatedBody);
    setTokenCookie(res, token);
    return sendSuccess(res, { user }, 201);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { user, token } = await authService.login(req.validatedBody);
    setTokenCookie(res, token);
    return sendSuccess(res, { user }, 200);
  } catch (err) {
    next(err);
  }
};

const logout = (req, res) => {
  clearTokenCookie(res);
  return sendSuccess(res, { message: "Logged out successfully." });
};

const forgotPassword = async (req, res, next) => {
  try {
    await authService.forgotPassword(req.validatedBody);
    // Generic message always — prevents email enumeration
    return sendSuccess(res, {
      message: "If the account exists, password recovery instructions have been sent.",
    });
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    await authService.resetPassword(req.validatedBody);
    return sendSuccess(res, { message: "Password updated successfully." });
  } catch (err) {
    next(err);
  }
};

module.exports = { signup, login, logout, forgotPassword, resetPassword };

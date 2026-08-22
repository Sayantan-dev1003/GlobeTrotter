// src/modules/auth/auth.routes.js

const express = require("express");
const router = express.Router();
const controller = require("./auth.controller");
const {
  validateSignup,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
} = require("../../validators/auth.validator");
const { protect } = require("../../middleware/auth.middleware");

// POST /api/v1/auth/signup
router.post("/signup", validateSignup, controller.signup);

// POST /api/v1/auth/login
router.post("/login", validateLogin, controller.login);

// POST /api/v1/auth/logout
router.post("/logout", protect, controller.logout);

// POST /api/v1/auth/forgot-password
router.post("/forgot-password", validateForgotPassword, controller.forgotPassword);

// POST /api/v1/auth/reset-password
router.post("/reset-password", validateResetPassword, controller.resetPassword);

module.exports = router;

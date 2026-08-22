// src/modules/users/users.routes.js

const express = require("express");
const router = express.Router();
const controller = require("./users.controller");
const { protect } = require("../../middleware/auth.middleware");
const { validateUpdateProfile, validateUpdatePreferences } = require("../../validators/user.validator");

// All /users/me routes require authentication
router.use(protect);

// GET /api/v1/users/me
router.get("/me", controller.getMe);

// PATCH /api/v1/users/me
router.patch("/me", validateUpdateProfile, controller.updateMe);

// PATCH /api/v1/users/me/preferences
router.patch("/me/preferences", validateUpdatePreferences, controller.updatePreferences);

// DELETE /api/v1/users/me
router.delete("/me", controller.deleteMe);

module.exports = router;

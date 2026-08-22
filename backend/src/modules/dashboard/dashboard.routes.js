// src/modules/dashboard/dashboard.routes.js

const express = require("express");
const router = express.Router();
const controller = require("./dashboard.controller");
const { protect } = require("../../middleware/auth.middleware");

// GET /api/v1/dashboard
router.get("/", protect, controller.getDashboard);

module.exports = router;

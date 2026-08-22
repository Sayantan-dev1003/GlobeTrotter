// src/modules/admin/admin.routes.js

const express = require("express");
const router = express.Router();
const controller = require("./admin.controller");
const { protect } = require("../../middleware/auth.middleware");
const { adminOnly } = require("../../middleware/admin.middleware");

// All admin routes: auth + admin role
router.use(protect, adminOnly);

// GET /api/v1/admin/analytics/summary
router.get("/analytics/summary", controller.getAnalyticsSummary);

// GET /api/v1/admin/analytics/cities
router.get("/analytics/cities", controller.getPopularCities);

// GET /api/v1/admin/analytics/activities
router.get("/analytics/activities", controller.getPopularActivities);

// GET /api/v1/admin/users
router.get("/users", controller.listUsers);

// PATCH /api/v1/admin/users/:userId/status
router.patch("/users/:userId/status", controller.setUserStatus);

module.exports = router;

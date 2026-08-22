// src/modules/tripActivities/tripActivities.routes.js
// Mounted at /api/v1/trips/:tripId/stops/:stopId/activities

const express = require("express");
const router = express.Router({ mergeParams: true });
const controller = require("./tripActivities.controller");
const { protect } = require("../../middleware/auth.middleware");
const {
  validateAddTripActivity,
  validateUpdateTripActivity,
  validateReorderActivities,
} = require("../../validators/activity.validator");

router.use(protect);

// PATCH /api/v1/trips/:tripId/stops/:stopId/activities/reorder  ← before /:id
router.patch("/reorder", validateReorderActivities, controller.reorderActivities);

// POST /api/v1/trips/:tripId/stops/:stopId/activities
router.post("/", validateAddTripActivity, controller.addActivity);

// PATCH /api/v1/trips/:tripId/stops/:stopId/activities/:tripActivityId
router.patch("/:tripActivityId", validateUpdateTripActivity, controller.updateActivity);

// DELETE /api/v1/trips/:tripId/stops/:stopId/activities/:tripActivityId
router.delete("/:tripActivityId", controller.removeActivity);

module.exports = router;

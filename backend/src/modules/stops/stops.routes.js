// src/modules/stops/stops.routes.js
// Mounted at /api/v1/trips/:tripId/stops

const express = require("express");
const router = express.Router({ mergeParams: true });
const controller = require("./stops.controller");
const { protect } = require("../../middleware/auth.middleware");
const { validateAddStop, validateUpdateStop, validateReorderStops } = require("../../validators/stop.validator");

// All routes protected
router.use(protect);

// PATCH /api/v1/trips/:tripId/stops/reorder  ← must be BEFORE /:stopId
router.patch("/reorder", validateReorderStops, controller.reorderStops);

// POST /api/v1/trips/:tripId/stops
router.post("/", validateAddStop, controller.addStop);

// GET /api/v1/trips/:tripId/stops/:stopId
router.get("/:stopId", controller.getStop);

// PATCH /api/v1/trips/:tripId/stops/:stopId
router.patch("/:stopId", validateUpdateStop, controller.updateStop);

// DELETE /api/v1/trips/:tripId/stops/:stopId
router.delete("/:stopId", controller.deleteStop);

module.exports = router;

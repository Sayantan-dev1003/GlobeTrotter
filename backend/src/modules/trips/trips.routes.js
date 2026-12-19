// src/modules/trips/trips.routes.js

const express = require("express");
const router = express.Router();
const controller = require("./trips.controller");
const { protect } = require("../../middleware/auth.middleware");
const { validateCreateTrip, validateUpdateTrip, validateCloneTrip } = require("../../validators/trip.validator");

// All trip routes are protected
router.use(protect);

// POST /api/v1/trips
router.post("/", validateCreateTrip, controller.createTrip);

// GET /api/v1/trips
router.get("/", controller.listTrips);

// GET /api/v1/trips/shared/me
router.get("/shared/me", controller.getMySharedTrips);

// GET /api/v1/trips/shared/public
router.get("/shared/public", controller.getPublicSharedTrips);

// GET /api/v1/trips/:tripId
router.get("/:tripId", controller.getTrip);

// POST /api/v1/trips/:tripId/clone
router.post("/:tripId/clone", validateCloneTrip, controller.cloneTrip);

// PATCH /api/v1/trips/:tripId
router.patch("/:tripId", validateUpdateTrip, controller.updateTrip);

// DELETE /api/v1/trips/:tripId
router.delete("/:tripId", controller.deleteTrip);

module.exports = router;

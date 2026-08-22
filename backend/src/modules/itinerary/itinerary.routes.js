// src/modules/itinerary/itinerary.routes.js
// Mounted at /api/v1/trips/:tripId

const express = require("express");
const router = express.Router({ mergeParams: true });
const controller = require("./itinerary.controller");
const { protect } = require("../../middleware/auth.middleware");

router.use(protect);

// GET /api/v1/trips/:tripId/itinerary
router.get("/itinerary", controller.getItinerary);

// GET /api/v1/trips/:tripId/calendar
router.get("/calendar", controller.getCalendar);

module.exports = router;

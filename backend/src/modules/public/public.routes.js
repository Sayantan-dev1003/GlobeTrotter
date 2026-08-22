// src/modules/public/public.routes.js

const express = require("express");
const router = express.Router();
const controller = require("./public.controller");
const { protect } = require("../../middleware/auth.middleware");

// GET /api/v1/public/itineraries/:shareToken  (no auth)
router.get("/itineraries/:shareToken", controller.getPublicItinerary);

// POST /api/v1/public/itineraries/:shareToken/copy  (auth required)
router.post("/itineraries/:shareToken/copy", protect, controller.copySharedTrip);

module.exports = router;

// src/modules/activities/activities.routes.js

const express = require("express");
const router = express.Router();
const controller = require("./activities.controller");

// GET /api/v1/activities/search  (public)
router.get("/search", controller.searchActivities);

// GET /api/v1/activities/:activityId  (public)
router.get("/:activityId", controller.getActivity);

module.exports = router;

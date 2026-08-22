// src/modules/budget/budget.routes.js
// Mounted at /api/v1/trips/:tripId

const express = require("express");
const router = express.Router({ mergeParams: true });
const controller = require("./budget.controller");
const { protect } = require("../../middleware/auth.middleware");
const { validateUpdateBudget } = require("../../validators/trip.validator");

router.use(protect);

// GET /api/v1/trips/:tripId/budget
router.get("/budget", controller.getTripBudget);

// PATCH /api/v1/trips/:tripId/budget
router.patch("/budget", validateUpdateBudget, controller.updateBudgetLimit);

module.exports = router;

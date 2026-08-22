// src/modules/sharing/sharing.routes.js
// Mounted at /api/v1/trips/:tripId

const express = require("express");
const router = express.Router({ mergeParams: true });
const controller = require("./sharing.controller");
const { protect } = require("../../middleware/auth.middleware");

router.use(protect);

// POST /api/v1/trips/:tripId/share
router.post("/share", controller.createShare);

// GET /api/v1/trips/:tripId/share
router.get("/share", controller.listShares);

// DELETE /api/v1/trips/:tripId/share/:shareId
router.delete("/share/:shareId", controller.revokeShare);

module.exports = router;

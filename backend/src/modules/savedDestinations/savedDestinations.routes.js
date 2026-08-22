// src/modules/savedDestinations/savedDestinations.routes.js

const express = require("express");
const router = express.Router();
const controller = require("./savedDestinations.controller");
const { protect } = require("../../middleware/auth.middleware");

router.use(protect);

// POST /api/v1/saved-destinations
router.post("/", controller.add);

// GET /api/v1/saved-destinations
router.get("/", controller.list);

// DELETE /api/v1/saved-destinations/:cityId
router.delete("/:cityId", controller.remove);

module.exports = router;

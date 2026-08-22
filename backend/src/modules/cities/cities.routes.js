// src/modules/cities/cities.routes.js

const express = require("express");
const router = express.Router();
const controller = require("./cities.controller");

// GET /api/v1/cities/search  (public)
router.get("/search", controller.searchCities);

// GET /api/v1/cities/:cityId  (public)
router.get("/:cityId", controller.getCity);

module.exports = router;

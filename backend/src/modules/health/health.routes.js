// src/modules/health/health.routes.js

const express = require("express");
const router = express.Router();
const prisma = require("../../config/prisma");
const { sendSuccess } = require("../../utils/response");

// GET /api/v1/health
router.get("/", async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return sendSuccess(res, { status: "ok", database: "ok" });
  } catch (err) {
    return sendSuccess(res, { status: "ok", database: "unreachable" }, 200);
  }
});

module.exports = router;

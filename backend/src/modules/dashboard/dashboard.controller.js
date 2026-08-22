// src/modules/dashboard/dashboard.controller.js

const dashboardService = require("./dashboard.service");
const { sendSuccess } = require("../../utils/response");

const getDashboard = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboard(req.user.id);
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard };

// src/modules/admin/admin.controller.js

const adminService = require("./admin.service");
const { sendSuccess } = require("../../utils/response");
const { parsePagination, buildMeta } = require("../../utils/paginate");

const getAnalyticsSummary = async (req, res, next) => {
  try {
    const data = await adminService.getAnalyticsSummary();
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
};

const getPopularCities = async (req, res, next) => {
  try {
    const data = await adminService.getPopularCities();
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
};

const getPopularActivities = async (req, res, next) => {
  try {
    const data = await adminService.getPopularActivities();
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const { users, total } = await adminService.listUsers(pagination);
    return sendSuccess(res, users, 200, buildMeta(pagination.page, pagination.limit, total));
  } catch (err) {
    next(err);
  }
};

const setUserStatus = async (req, res, next) => {
  try {
    const updated = await adminService.setUserStatus(req.params.userId, req.body);
    return sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAnalyticsSummary, getPopularCities, getPopularActivities, listUsers, setUserStatus };

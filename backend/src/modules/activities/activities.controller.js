// src/modules/activities/activities.controller.js

const activitiesService = require("./activities.service");
const { sendSuccess } = require("../../utils/response");
const { parsePagination, buildMeta } = require("../../utils/paginate");

const searchActivities = async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const { activities, total } = await activitiesService.searchActivities(req.query, pagination);
    return sendSuccess(res, activities, 200, buildMeta(pagination.page, pagination.limit, total));
  } catch (err) {
    next(err);
  }
};

const getActivity = async (req, res, next) => {
  try {
    const activity = await activitiesService.getActivity(req.params.activityId);
    return sendSuccess(res, activity);
  } catch (err) {
    next(err);
  }
};

module.exports = { searchActivities, getActivity };

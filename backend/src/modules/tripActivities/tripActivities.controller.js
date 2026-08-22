// src/modules/tripActivities/tripActivities.controller.js

const tripActivitiesService = require("./tripActivities.service");
const { sendSuccess } = require("../../utils/response");

const addActivity = async (req, res, next) => {
  try {
    const ta = await tripActivitiesService.addActivity(
      req.params.tripId,
      req.params.stopId,
      req.user.id,
      req.validatedBody
    );
    return sendSuccess(res, ta, 201);
  } catch (err) {
    next(err);
  }
};

const updateActivity = async (req, res, next) => {
  try {
    const ta = await tripActivitiesService.updateActivity(
      req.params.tripId,
      req.params.stopId,
      req.params.tripActivityId,
      req.user.id,
      req.validatedBody
    );
    return sendSuccess(res, ta);
  } catch (err) {
    next(err);
  }
};

const removeActivity = async (req, res, next) => {
  try {
    await tripActivitiesService.removeActivity(
      req.params.tripId,
      req.params.stopId,
      req.params.tripActivityId,
      req.user.id
    );
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};

const reorderActivities = async (req, res, next) => {
  try {
    const result = await tripActivitiesService.reorderActivities(
      req.params.tripId,
      req.params.stopId,
      req.user.id,
      req.validatedBody
    );
    return sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
};

module.exports = { addActivity, updateActivity, removeActivity, reorderActivities };

// src/modules/stops/stops.controller.js

const stopsService = require("./stops.service");
const { sendSuccess } = require("../../utils/response");

const addStop = async (req, res, next) => {
  try {
    const stop = await stopsService.addStop(req.params.tripId, req.user.id, req.validatedBody);
    return sendSuccess(res, stop, 201);
  } catch (err) {
    next(err);
  }
};

const getStop = async (req, res, next) => {
  try {
    const stop = await stopsService.getStop(req.params.tripId, req.params.stopId, req.user.id);
    return sendSuccess(res, stop);
  } catch (err) {
    next(err);
  }
};

const updateStop = async (req, res, next) => {
  try {
    const stop = await stopsService.updateStop(
      req.params.tripId,
      req.params.stopId,
      req.user.id,
      req.validatedBody
    );
    return sendSuccess(res, stop);
  } catch (err) {
    next(err);
  }
};

const deleteStop = async (req, res, next) => {
  try {
    await stopsService.deleteStop(req.params.tripId, req.params.stopId, req.user.id);
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};

const reorderStops = async (req, res, next) => {
  try {
    const result = await stopsService.reorderStops(
      req.params.tripId,
      req.user.id,
      req.validatedBody
    );
    return sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
};

module.exports = { addStop, getStop, updateStop, deleteStop, reorderStops };

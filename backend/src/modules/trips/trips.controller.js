// src/modules/trips/trips.controller.js

const tripsService = require("./trips.service");
const { sendSuccess } = require("../../utils/response");
const { parsePagination, buildMeta } = require("../../utils/paginate");

const createTrip = async (req, res, next) => {
  try {
    const trip = await tripsService.createTrip(req.user.id, req.validatedBody);
    return sendSuccess(res, trip, 201);
  } catch (err) {
    next(err);
  }
};

const listTrips = async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const { trips, total } = await tripsService.listTrips(req.user.id, req.query, pagination);
    return sendSuccess(res, trips, 200, buildMeta(pagination.page, pagination.limit, total));
  } catch (err) {
    next(err);
  }
};

const getTrip = async (req, res, next) => {
  try {
    const trip = await tripsService.getTrip(req.params.tripId, req.user.id);
    return sendSuccess(res, trip);
  } catch (err) {
    next(err);
  }
};

const updateTrip = async (req, res, next) => {
  try {
    const trip = await tripsService.updateTrip(req.params.tripId, req.user.id, req.validatedBody);
    return sendSuccess(res, trip);
  } catch (err) {
    next(err);
  }
};

const deleteTrip = async (req, res, next) => {
  try {
    await tripsService.deleteTrip(req.params.tripId, req.user.id);
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};

const getMySharedTrips = async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const { trips, total } = await tripsService.getMySharedTrips(req.user.id, pagination);
    return sendSuccess(res, trips, 200, buildMeta(pagination.page, pagination.limit, total));
  } catch (err) {
    next(err);
  }
};

const getPublicSharedTrips = async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const { trips, total } = await tripsService.getPublicSharedTrips(pagination);
    return sendSuccess(res, trips, 200, buildMeta(pagination.page, pagination.limit, total));
  } catch (err) {
    next(err);
  }
};

const cloneTrip = async (req, res, next) => {
  try {
    const trip = await tripsService.cloneTrip(req.params.tripId, req.user.id, req.validatedBody.newStartDate);
    return sendSuccess(res, trip, 201);
  } catch (err) {
    next(err);
  }
};

module.exports = { createTrip, listTrips, getTrip, updateTrip, deleteTrip, getMySharedTrips, getPublicSharedTrips, cloneTrip };

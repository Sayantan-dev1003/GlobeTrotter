// src/modules/itinerary/itinerary.controller.js

const itineraryService = require("./itinerary.service");
const { sendSuccess } = require("../../utils/response");

const getItinerary = async (req, res, next) => {
  try {
    const data = await itineraryService.getItinerary(req.params.tripId, req.user.id);
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
};

const getCalendar = async (req, res, next) => {
  try {
    const data = await itineraryService.getCalendar(req.params.tripId, req.user.id);
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getItinerary, getCalendar };

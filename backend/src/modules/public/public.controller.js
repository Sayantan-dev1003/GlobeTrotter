// src/modules/public/public.controller.js

const publicService = require("./public.service");
const { sendSuccess } = require("../../utils/response");

const getPublicItinerary = async (req, res, next) => {
  try {
    const data = await publicService.getPublicItinerary(req.params.shareToken);
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
};

const copySharedTrip = async (req, res, next) => {
  try {
    const result = await publicService.copySharedTrip(
      req.params.shareToken,
      req.user.id,
      req.body || {}
    );
    return sendSuccess(res, result, 201);
  } catch (err) {
    next(err);
  }
};

module.exports = { getPublicItinerary, copySharedTrip };

// src/modules/savedDestinations/savedDestinations.controller.js

const savedService = require("./savedDestinations.service");
const { sendSuccess } = require("../../utils/response");

const add = async (req, res, next) => {
  try {
    const result = await savedService.addSavedDestination(req.user.id, req.body);
    return sendSuccess(res, result, 201);
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const destinations = await savedService.listSavedDestinations(req.user.id);
    return sendSuccess(res, destinations);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await savedService.removeSavedDestination(req.user.id, req.params.cityId);
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { add, list, remove };

// src/modules/budget/budget.controller.js

const budgetService = require("./budget.service");
const { sendSuccess } = require("../../utils/response");
const { validateUpdateBudget } = require("../../validators/trip.validator");

const getTripBudget = async (req, res, next) => {
  try {
    const data = await budgetService.getTripBudget(req.params.tripId, req.user.id);
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
};

const updateBudgetLimit = async (req, res, next) => {
  try {
    const data = await budgetService.updateBudgetLimit(
      req.params.tripId,
      req.user.id,
      req.validatedBody
    );
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getTripBudget, updateBudgetLimit };

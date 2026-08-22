// src/modules/expenses/expenses.controller.js

const expensesService = require("./expenses.service");
const { sendSuccess } = require("../../utils/response");
const { parsePagination, buildMeta } = require("../../utils/paginate");

const createExpense = async (req, res, next) => {
  try {
    const expense = await expensesService.createExpense(
      req.params.tripId,
      req.user.id,
      req.validatedBody
    );
    return sendSuccess(res, expense, 201);
  } catch (err) {
    next(err);
  }
};

const listExpenses = async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const { expenses, total } = await expensesService.listExpenses(
      req.params.tripId,
      req.user.id,
      req.query,
      pagination
    );
    return sendSuccess(res, expenses, 200, buildMeta(pagination.page, pagination.limit, total));
  } catch (err) {
    next(err);
  }
};

const updateExpense = async (req, res, next) => {
  try {
    const expense = await expensesService.updateExpense(
      req.params.tripId,
      req.params.expenseId,
      req.user.id,
      req.validatedBody
    );
    return sendSuccess(res, expense);
  } catch (err) {
    next(err);
  }
};

const deleteExpense = async (req, res, next) => {
  try {
    await expensesService.deleteExpense(
      req.params.tripId,
      req.params.expenseId,
      req.user.id
    );
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { createExpense, listExpenses, updateExpense, deleteExpense };

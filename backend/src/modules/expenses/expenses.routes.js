// src/modules/expenses/expenses.routes.js
// Mounted at /api/v1/trips/:tripId

const express = require("express");
const router = express.Router({ mergeParams: true });
const controller = require("./expenses.controller");
const { protect } = require("../../middleware/auth.middleware");
const { validateCreateExpense, validateUpdateExpense } = require("../../validators/expense.validator");

router.use(protect);

// POST /api/v1/trips/:tripId/expenses
router.post("/expenses", validateCreateExpense, controller.createExpense);

// GET /api/v1/trips/:tripId/expenses
router.get("/expenses", controller.listExpenses);

// PATCH /api/v1/trips/:tripId/expenses/:expenseId
router.patch("/expenses/:expenseId", validateUpdateExpense, controller.updateExpense);

// DELETE /api/v1/trips/:tripId/expenses/:expenseId
router.delete("/expenses/:expenseId", controller.deleteExpense);

module.exports = router;

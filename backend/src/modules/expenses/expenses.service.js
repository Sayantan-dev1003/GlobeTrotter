// src/modules/expenses/expenses.service.js

const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");
const { getOwnedTrip } = require("../trips/trips.service");

const createExpense = async (tripId, userId, data) => {
  const { stopId, expenseDate, category, description, amount, currencyCode, source } = data;

  await getOwnedTrip(tripId, userId);

  // Validate stop belongs to trip if provided
  if (stopId) {
    const stop = await prisma.tripStop.findFirst({ where: { id: stopId, trip_id: tripId } });
    if (!stop) throw new AppError("Stop not found in this trip.", 404, "STOP_NOT_FOUND");
  }

  const expense = await prisma.expense.create({
    data: {
      trip_id: tripId,
      stop_id: stopId,
      expense_date: expenseDate ? new Date(expenseDate) : null,
      category,
      description,
      amount,
      currency_code: currencyCode,
      source,
    },
  });

  return {
    id: expense.id,
    tripId: expense.trip_id,
    stopId: expense.stop_id,
    expenseDate: expense.expense_date,
    category: expense.category,
    description: expense.description,
    amount: expense.amount,
    currencyCode: expense.currency_code,
    source: expense.source,
  };
};

const listExpenses = async (tripId, userId, query, pagination) => {
  await getOwnedTrip(tripId, userId);

  const { category, startDate, endDate } = query;

  const where = {
    trip_id: tripId,
    ...(category && { category }),
    ...(startDate || endDate
      ? {
          expense_date: {
            ...(startDate && { gte: new Date(startDate) }),
            ...(endDate && { lte: new Date(endDate) }),
          },
        }
      : {}),
  };

  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      orderBy: { expense_date: "desc" },
      skip: pagination.skip,
      take: pagination.take,
    }),
    prisma.expense.count({ where }),
  ]);

  return { expenses, total };
};

const updateExpense = async (tripId, expenseId, userId, data) => {
  await getOwnedTrip(tripId, userId);

  const expense = await prisma.expense.findFirst({ where: { id: expenseId, trip_id: tripId } });
  if (!expense) throw new AppError("Expense not found.", 404, "EXPENSE_NOT_FOUND");

  const { expenseDate, category, description, amount, currencyCode, source } = data;

  return prisma.expense.update({
    where: { id: expenseId },
    data: {
      ...(expenseDate !== undefined && { expense_date: expenseDate ? new Date(expenseDate) : null }),
      ...(category && { category }),
      ...(description !== undefined && { description }),
      ...(amount !== undefined && { amount }),
      ...(currencyCode && { currency_code: currencyCode }),
      ...(source !== undefined && { source }),
    },
  });
};

const deleteExpense = async (tripId, expenseId, userId) => {
  await getOwnedTrip(tripId, userId);

  const expense = await prisma.expense.findFirst({ where: { id: expenseId, trip_id: tripId } });
  if (!expense) throw new AppError("Expense not found.", 404, "EXPENSE_NOT_FOUND");

  await prisma.expense.delete({ where: { id: expenseId } });
};

module.exports = { createExpense, listExpenses, updateExpense, deleteExpense };

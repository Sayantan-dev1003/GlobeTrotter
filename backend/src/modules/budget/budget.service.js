// src/modules/budget/budget.service.js

const prisma = require("../../config/prisma");
const { getOwnedTrip } = require("../trips/trips.service");

// ─── Get Trip Budget ──────────────────────────────────────────────────────────

const getTripBudget = async (tripId, userId) => {
  const trip = await getOwnedTrip(tripId, userId);

  const expenses = await prisma.expense.findMany({
    where: { trip_id: tripId },
    select: {
      amount: true,
      currency_code: true,
      category: true,
      expense_date: true,
    },
  });

  // Category totals
  const categoryBreakdown = {
    transport: 0,
    stay: 0,
    activities: 0,
    meals: 0,
    other: 0,
  };

  let totalEstimatedCost = 0;

  for (const exp of expenses) {
    const amount = Number(exp.amount);
    totalEstimatedCost += amount;

    switch (exp.category) {
      case "TRANSPORT":
        categoryBreakdown.transport += amount;
        break;
      case "STAY":
        categoryBreakdown.stay += amount;
        break;
      case "ACTIVITY":
        categoryBreakdown.activities += amount;
        break;
      case "MEAL":
        categoryBreakdown.meals += amount;
        break;
      default:
        categoryBreakdown.other += amount;
    }
  }

  // Trip duration in days
  const startDate = new Date(trip.start_date);
  const endDate = new Date(trip.end_date);
  const tripDays = Math.max(
    1,
    Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
  );
  const averageCostPerDay = totalEstimatedCost / tripDays;

  // Daily breakdown
  const dailyMap = new Map();
  for (const exp of expenses) {
    if (!exp.expense_date) continue;
    const dateKey = exp.expense_date.toISOString().split("T")[0];
    if (!dailyMap.has(dateKey)) {
      dailyMap.set(dateKey, 0);
    }
    dailyMap.set(dateKey, dailyMap.get(dateKey) + Number(exp.amount));
  }

  const dailyBudgetLimit = trip.budget_limit ? Number(trip.budget_limit) / tripDays : null;

  const dailyBreakdown = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, estimatedCost]) => ({
      date,
      estimatedCost: parseFloat(estimatedCost.toFixed(2)),
      budgetLimit: dailyBudgetLimit ? parseFloat(dailyBudgetLimit.toFixed(2)) : null,
      overBudget: dailyBudgetLimit ? estimatedCost > dailyBudgetLimit : false,
    }));

  return {
    tripId,
    currencyCode: trip.budget_currency || "USD",
    budgetLimit: trip.budget_limit ? Number(trip.budget_limit) : null,
    totalEstimatedCost: parseFloat(totalEstimatedCost.toFixed(2)),
    averageCostPerDay: parseFloat(averageCostPerDay.toFixed(2)),
    categoryBreakdown: Object.fromEntries(
      Object.entries(categoryBreakdown).map(([k, v]) => [k, parseFloat(v.toFixed(2))])
    ),
    dailyBreakdown,
  };
};

// ─── Update Budget Limit ──────────────────────────────────────────────────────

const updateBudgetLimit = async (tripId, userId, { budgetLimit, budgetCurrency }) => {
  await getOwnedTrip(tripId, userId);

  const updated = await prisma.trip.update({
    where: { id: tripId },
    data: { budget_limit: budgetLimit, budget_currency: budgetCurrency },
    select: { id: true, budget_limit: true, budget_currency: true },
  });

  return {
    tripId: updated.id,
    budgetLimit: updated.budget_limit,
    currencyCode: updated.budget_currency,
  };
};

module.exports = { getTripBudget, updateBudgetLimit };

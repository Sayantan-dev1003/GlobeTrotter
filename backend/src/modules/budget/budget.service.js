// src/modules/budget/budget.service.js

const prisma = require("../../config/prisma");
const { getOwnedTrip } = require("../trips/trips.service");

// ─── Get Trip Budget ──────────────────────────────────────────────────────────

// ─── Get Trip Budget ──────────────────────────────────────────────────────────

const normalizeCategory = (cat) => {
  if (!cat) return "activities";
  const c = String(cat).toUpperCase();
  if (c === "TRANSPORT" || c.includes("FLIGHT") || c.includes("TRAIN") || c.includes("BUS") || c.includes("TAXI")) return "transport";
  if (c === "STAY" || c.includes("HOTEL") || c.includes("HOSTEL") || c.includes("ACCOMMODATION")) return "stay";
  if (c === "MEAL" || c.includes("FOOD") || c.includes("DINING") || c.includes("RESTAURANT") || c.includes("DRINK")) return "meals";
  if (c === "ACTIVITY" || c.includes("TOUR") || c.includes("SIGHT") || c.includes("MUSEUM") || c.includes("TICKET")) return "activities";
  return "other";
};

const getTripBudget = async (tripId, userId) => {
  const trip = await getOwnedTrip(tripId, userId);

  // 1. Fetch any direct expense records
  const expenses = await prisma.expense.findMany({
    where: { trip_id: tripId },
    select: {
      amount: true,
      currency_code: true,
      category: true,
      expense_date: true,
    },
  });

  // 2. Fetch all stops and their scheduled trip activities
  const stops = await prisma.tripStop.findMany({
    where: { trip_id: tripId },
    orderBy: { stop_order: "asc" },
    include: {
      city: {
        select: {
          id: true,
          name: true,
          country_name: true,
        },
      },
      trip_activities: {
        include: {
          activity: {
            select: {
              id: true,
              name: true,
              type: true,
              category: true,
              currency_code: true,
            },
          },
        },
      },
    },
  });

  // Preserve source currency. Never add amounts from different currencies
  // without an FX rate. Only trip-budget-currency values participate in the
  // single headline total and budget comparison.
  const baseCurrency = String(trip.budget_currency || "EUR").toUpperCase();
  const currencyTotals = new Map();
  const ensureCurrency = (code) => {
    const currency = String(code || baseCurrency).toUpperCase();
    if (!currencyTotals.has(currency)) {
      currencyTotals.set(currency, {
        currencyCode: currency,
        totalEstimatedCost: 0,
        categoryBreakdown: { transport: 0, stay: 0, activities: 0, meals: 0, other: 0 },
      });
    }
    return currencyTotals.get(currency);
  };
  const dailyMap = new Map();
  const addAmount = (currencyCode, category, amount, date) => {
    const currency = String(currencyCode || baseCurrency).toUpperCase();
    const bucket = ensureCurrency(currency);
    const catKey = normalizeCategory(category);
    bucket.totalEstimatedCost += amount;
    bucket.categoryBreakdown[catKey] += amount;

    if (date) {
      const dateKey = date.toISOString().split("T")[0];
      if (!dailyMap.has(dateKey)) dailyMap.set(dateKey, new Map());
      const byCurrency = dailyMap.get(dateKey);
      byCurrency.set(currency, (byCurrency.get(currency) || 0) + amount);
    }
  };

  for (const exp of expenses) {
    addAmount(exp.currency_code, exp.category, Number(exp.amount) || 0, exp.expense_date);
  }

  let totalActivitiesCount = 0;
  for (const stop of stops) {
    for (const ta of stop.trip_activities) {
      totalActivitiesCount++;
      const cost = Number(ta.estimated_cost) || 0;
      if (cost > 0) {
        addAmount(ta.currency_code || ta.activity?.currency_code, ta.category || ta.activity?.category || ta.activity?.type, cost, ta.activity_date);
      }
    }
  }

  const baseBucket = ensureCurrency(baseCurrency);
  const currencyBreakdown = Array.from(currencyTotals.values()).map((bucket) => ({
    currencyCode: bucket.currencyCode,
    totalEstimatedCost: Number(bucket.totalEstimatedCost.toFixed(2)),
    categoryBreakdown: Object.fromEntries(
      Object.entries(bucket.categoryBreakdown).map(([key, value]) => [key, Number(value.toFixed(2))])
    ),
  }));
  const totalEstimatedCost = Number(baseBucket.totalEstimatedCost.toFixed(2));
  const categoryBreakdown = Object.fromEntries(
    Object.entries(baseBucket.categoryBreakdown).map(([key, value]) => [key, Number(value.toFixed(2))])
  );
  const unconvertedCurrencies = currencyBreakdown.filter((bucket) => bucket.currencyCode !== baseCurrency);
  // Trip duration in days
  const startDate = new Date(trip.start_date);
  const endDate = new Date(trip.end_date);
  const tripDays = Math.max(
    1,
    Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
  );
  const averageCostPerDay = totalEstimatedCost / tripDays;
  const dailyBudgetLimit = trip.budget_limit ? Number(trip.budget_limit) / tripDays : null;

  // Build full daily timeline (including all trip days)
  const allDates = [];
  const curDate = new Date(startDate);
  while (curDate <= endDate) {
    allDates.push(curDate.toISOString().split("T")[0]);
    curDate.setDate(curDate.getDate() + 1);
  }
  for (const k of dailyMap.keys()) {
    if (!allDates.includes(k)) allDates.push(k);
  }
  allDates.sort();

  const dailyBreakdown = allDates.map((date) => {
    const byCurrency = dailyMap.get(date) || new Map();
    const currencyBreakdown = Object.fromEntries(
      Array.from(byCurrency.entries()).map(([code, value]) => [code, Number(value.toFixed(2))])
    );
    const cost = Number((byCurrency.get(baseCurrency) || 0).toFixed(2));
    return {
      date,
      estimatedCost: cost,
      currencyCode: baseCurrency,
      currencyBreakdown,
      budgetLimit: dailyBudgetLimit ? parseFloat(dailyBudgetLimit.toFixed(2)) : null,
      overBudget: dailyBudgetLimit ? cost > dailyBudgetLimit : false,
    };
  });

  return {
    tripId,
    tripName: trip.name,
    currencyCode: baseCurrency,
    budgetLimit: trip.budget_limit ? Number(trip.budget_limit) : null,
    totalEstimatedCost,
    currencyBreakdown,
    hasUnconvertedAmounts: unconvertedCurrencies.length > 0,
    unconvertedCurrencies,
    averageCostPerDay: parseFloat(averageCostPerDay.toFixed(2)),
    tripDays,
    totalActivitiesCount,
    stopsCount: stops.length,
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

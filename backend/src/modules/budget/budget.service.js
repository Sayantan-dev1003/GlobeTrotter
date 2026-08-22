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
            },
          },
        },
      },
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
  const dailyMap = new Map();

  // Process expense records
  for (const exp of expenses) {
    const amount = Number(exp.amount) || 0;
    totalEstimatedCost += amount;
    const catKey = normalizeCategory(exp.category);
    categoryBreakdown[catKey] += amount;

    if (exp.expense_date) {
      const dateKey = exp.expense_date.toISOString().split("T")[0];
      dailyMap.set(dateKey, (dailyMap.get(dateKey) || 0) + amount);
    }
  }

  // Process trip activities
  let totalActivitiesCount = 0;
  for (const stop of stops) {
    for (const ta of stop.trip_activities) {
      totalActivitiesCount++;
      const cost = Number(ta.estimated_cost) || 0;
      if (cost > 0) {
        totalEstimatedCost += cost;
        const catKey = normalizeCategory(ta.category || ta.activity?.category || ta.activity?.type);
        categoryBreakdown[catKey] += cost;

        if (ta.activity_date) {
          const dateKey = ta.activity_date.toISOString().split("T")[0];
          dailyMap.set(dateKey, (dailyMap.get(dateKey) || 0) + cost);
        }
      }
    }
  }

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
    const cost = parseFloat((dailyMap.get(date) || 0).toFixed(2));
    return {
      date,
      estimatedCost: cost,
      budgetLimit: dailyBudgetLimit ? parseFloat(dailyBudgetLimit.toFixed(2)) : null,
      overBudget: dailyBudgetLimit ? cost > dailyBudgetLimit : false,
    };
  });

  return {
    tripId,
    tripName: trip.name,
    currencyCode: trip.budget_currency || "EUR",
    budgetLimit: trip.budget_limit ? Number(trip.budget_limit) : null,
    totalEstimatedCost: parseFloat(totalEstimatedCost.toFixed(2)),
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

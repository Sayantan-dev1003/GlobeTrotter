// src/modules/dashboard/dashboard.service.js

const prisma = require("../../config/prisma");

const getDashboard = async (userId) => {
  const now = new Date();

  // Run queries in parallel for performance
  const [user, recentTrips, upcomingTrips, recommendedCities] = await Promise.all([
    // User basic info
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, first_name: true, last_name: true, profile_photo_url: true },
    }),

    // Recent trips (last 3, by updated_at)
    prisma.trip.findMany({
      where: { user_id: userId, deleted_at: null },
      orderBy: { updated_at: "desc" },
      take: 3,
      select: {
        id: true,
        name: true,
        start_date: true,
        end_date: true,
        cover_photo_url: true,
        _count: { select: { stops: true } },
      },
    }),

    // Upcoming trips (start_date >= today)
    prisma.trip.findMany({
      where: {
        user_id: userId,
        deleted_at: null,
        start_date: { gte: now },
      },
      orderBy: { start_date: "asc" },
      take: 3,
      select: {
        id: true,
        name: true,
        start_date: true,
        end_date: true,
        cover_photo_url: true,
        _count: { select: { stops: true } },
      },
    }),

    // Recommended cities — top by popularity
    prisma.city.findMany({
      orderBy: { popularity_score: "desc" },
      take: 6,
      select: {
        id: true,
        name: true,
        country_name: true,
        image_url: true,
        cost_index: true,
        popularity_score: true,
        description: true,
      },
    }),
  ]);

  // Budget highlights — total estimated cost for active trips
  const activeTrips = await prisma.trip.findMany({
    where: {
      user_id: userId,
      deleted_at: null,
      end_date: { gte: now },
    },
    include: {
      expenses: { select: { amount: true, currency_code: true } },
    },
    take: 5,
  });

  const budgetHighlights = activeTrips.map((trip) => {
    const total = trip.expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    return {
      tripId: trip.id,
      tripName: trip.name,
      totalEstimatedCost: total,
      budgetLimit: trip.budget_limit ? Number(trip.budget_limit) : null,
      currency: trip.budget_currency,
    };
  });

  return {
    user,
    recentTrips: recentTrips.map((t) => ({
      ...t,
      stopCount: t._count.stops,
      _count: undefined,
    })),
    upcomingTrips: upcomingTrips.map((t) => ({
      ...t,
      stopCount: t._count.stops,
      _count: undefined,
    })),
    recommendedCities,
    budgetHighlights,
  };
};

module.exports = { getDashboard };

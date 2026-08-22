// src/modules/admin/admin.service.js

const prisma = require("../../config/prisma");

// ─── Analytics Summary ────────────────────────────────────────────────────────

const getAnalyticsSummary = async () => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalUsers, totalTrips, tripsThisMonth, activeUsers] = await Promise.all([
    prisma.user.count(),
    prisma.trip.count({ where: { deleted_at: null } }),
    prisma.trip.count({ where: { created_at: { gte: startOfMonth }, deleted_at: null } }),
    prisma.user.count({ where: { is_active: true } }),
  ]);

  return { totalUsers, totalTrips, tripsCreatedThisMonth: tripsThisMonth, activeUsers };
};

// ─── Popular Cities ───────────────────────────────────────────────────────────

const getPopularCities = async () => {
  const results = await prisma.tripStop.groupBy({
    by: ["city_id"],
    _count: { city_id: true },
    orderBy: { _count: { city_id: "desc" } },
    take: 10,
  });

  const cityIds = results.map((r) => r.city_id);
  const cities = await prisma.city.findMany({
    where: { id: { in: cityIds } },
    select: { id: true, name: true, country_name: true, image_url: true },
  });

  const cityMap = Object.fromEntries(cities.map((c) => [c.id, c]));

  return results.map((r) => ({
    cityId: r.city_id,
    ...cityMap[r.city_id],
    tripCount: r._count.city_id,
  }));
};

// ─── Popular Activities ───────────────────────────────────────────────────────

const getPopularActivities = async () => {
  const results = await prisma.tripActivity.groupBy({
    by: ["activity_id"],
    _count: { activity_id: true },
    orderBy: { _count: { activity_id: "desc" } },
    take: 10,
  });

  const activityIds = results.map((r) => r.activity_id);
  const activities = await prisma.activity.findMany({
    where: { id: { in: activityIds } },
    select: { id: true, name: true, type: true, image_url: true },
  });

  const activityMap = Object.fromEntries(activities.map((a) => [a.id, a]));

  return results.map((r) => ({
    activityId: r.activity_id,
    ...activityMap[r.activity_id],
    selectionCount: r._count.activity_id,
  }));
};

// ─── List Users ───────────────────────────────────────────────────────────────

const listUsers = async (pagination) => {
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      orderBy: { created_at: "desc" },
      skip: pagination.skip,
      take: pagination.take,
      select: {
        id: true,
        first_name: true,
        last_name: true,
        email: true,
        role: true,
        is_active: true,
        created_at: true,
        _count: { select: { trips: true } },
      },
    }),
    prisma.user.count(),
  ]);

  return { users, total };
};

// ─── Toggle User Status ───────────────────────────────────────────────────────

const setUserStatus = async (userId, { isActive }) => {
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { is_active: isActive },
    select: { id: true, email: true, is_active: true },
  });
  return updated;
};

module.exports = {
  getAnalyticsSummary,
  getPopularCities,
  getPopularActivities,
  listUsers,
  setUserStatus,
};

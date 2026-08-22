// src/modules/activities/activities.service.js

const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");

// ─── Search Activities ────────────────────────────────────────────────────────

const searchActivities = async (query, pagination) => {
  const { q, cityId, type, minCost, maxCost, minDuration, maxDuration, sort } = query;

  const where = {
    ...(q && { name: { contains: q, mode: "insensitive" } }),
    ...(cityId && { city_id: cityId }),
    ...(type && { type: { equals: type.toUpperCase() } }),
    ...(minCost || maxCost
      ? {
          estimated_cost: {
            ...(minCost && { gte: parseFloat(minCost) }),
            ...(maxCost && { lte: parseFloat(maxCost) }),
          },
        }
      : {}),
    ...(minDuration || maxDuration
      ? {
          duration_minutes: {
            ...(minDuration && { gte: parseInt(minDuration, 10) }),
            ...(maxDuration && { lte: parseInt(maxDuration, 10) }),
          },
        }
      : {}),
  };

  const orderBy =
    sort === "cost"
      ? { estimated_cost: "asc" }
      : sort === "-cost"
      ? { estimated_cost: "desc" }
      : sort === "duration"
      ? { duration_minutes: "asc" }
      : sort === "name"
      ? { name: "asc" }
      : { popularity_score: "desc" };

  const [activities, total] = await Promise.all([
    prisma.activity.findMany({
      where,
      orderBy,
      skip: pagination.skip,
      take: pagination.take,
      select: {
        id: true,
        city_id: true,
        name: true,
        type: true,
        description: true,
        image_url: true,
        estimated_cost: true,
        currency_code: true,
        duration_minutes: true,
        popularity_score: true,
      },
    }),
    prisma.activity.count({ where }),
  ]);

  return { activities, total };
};

// ─── Get Activity ─────────────────────────────────────────────────────────────

const getActivity = async (activityId) => {
  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    select: {
      id: true,
      city_id: true,
      name: true,
      type: true,
      description: true,
      image_url: true,
      estimated_cost: true,
      currency_code: true,
      duration_minutes: true,
      popularity_score: true,
      city: { select: { name: true, country_name: true } },
    },
  });

  if (!activity) throw new AppError("Activity not found.", 404, "ACTIVITY_NOT_FOUND");
  return activity;
};

module.exports = { searchActivities, getActivity };

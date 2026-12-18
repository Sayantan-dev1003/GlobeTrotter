// src/modules/trips/trips.service.js

const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");

// ─── Helper: verify trip ownership ───────────────────────────────────────────

const getOwnedTrip = async (tripId, userId) => {
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, deleted_at: null },
  });

  if (!trip) throw new AppError("Trip not found.", 404, "TRIP_NOT_FOUND");
  if (trip.user_id !== userId) throw new AppError("Access denied.", 403, "FORBIDDEN");

  return trip;
};

// ─── Create Trip ──────────────────────────────────────────────────────────────

const createTrip = async (userId, data) => {
  const { name, description, startDate, endDate, coverPhotoUrl, budgetLimit, budgetCurrency } = data;

  const trip = await prisma.trip.create({
    data: {
      user_id: userId,
      name,
      description,
      start_date: new Date(startDate),
      end_date: new Date(endDate),
      cover_photo_url: coverPhotoUrl,
      budget_limit: budgetLimit,
      budget_currency: budgetCurrency,
    },
  });

  return {
    id: trip.id,
    name: trip.name,
    description: trip.description,
    startDate: trip.start_date,
    endDate: trip.end_date,
    coverPhotoUrl: trip.cover_photo_url,
    budgetLimit: trip.budget_limit,
    budgetCurrency: trip.budget_currency,
    ownerId: trip.user_id,
    createdAt: trip.created_at,
  };
};

// ─── List My Trips ────────────────────────────────────────────────────────────

const listTrips = async (userId, query, pagination) => {
  const { status, search, sort } = query;
  const now = new Date();

  const where = {
    user_id: userId,
    deleted_at: null,
    ...(search && { name: { contains: search, mode: "insensitive" } }),
  };

  if (status === "upcoming") {
    where.start_date = { gte: now };
  } else if (status === "past") {
    where.end_date = { lt: now };
  } else if (status === "ongoing") {
    where.start_date = { lte: now };
    where.end_date = { gte: now };
  }

  const orderBy = sort === "-startDate" ? { start_date: "desc" } : { updated_at: "desc" };

  const [trips, total] = await Promise.all([
    prisma.trip.findMany({
      where,
      orderBy,
      skip: pagination.skip,
      take: pagination.take,
      include: {
        _count: { select: { stops: true } },
      },
    }),
    prisma.trip.count({ where }),
  ]);

  return {
    trips: trips.map((t) => ({
      id: t.id,
      name: t.name,
      startDate: t.start_date,
      endDate: t.end_date,
      coverPhotoUrl: t.cover_photo_url,
      stopCount: t._count.stops,
      budgetLimit: t.budget_limit,
      budgetCurrency: t.budget_currency,
    })),
    total,
  };
};

// ─── Get Trip ─────────────────────────────────────────────────────────────────

const getTrip = async (tripId, userId) => {
  const trip = await getOwnedTrip(tripId, userId);

  const stopCount = await prisma.tripStop.count({ where: { trip_id: tripId } });

  return {
    id: trip.id,
    name: trip.name,
    description: trip.description,
    startDate: trip.start_date,
    endDate: trip.end_date,
    coverPhotoUrl: trip.cover_photo_url,
    budgetLimit: trip.budget_limit,
    budgetCurrency: trip.budget_currency,
    stopCount,
    ownerId: trip.user_id,
    createdAt: trip.created_at,
    updatedAt: trip.updated_at,
  };
};

// ─── Update Trip ──────────────────────────────────────────────────────────────

const updateTrip = async (tripId, userId, data) => {
  const trip = await getOwnedTrip(tripId, userId);
  const { name, description, startDate, endDate, coverPhotoUrl, budgetLimit, budgetCurrency } = data;

  const effectiveStart = startDate ? new Date(`${startDate}T00:00:00.000Z`) : new Date(trip.start_date);
  const effectiveEnd = endDate ? new Date(`${endDate}T00:00:00.000Z`) : new Date(trip.end_date);
  if (Number.isNaN(effectiveStart.getTime()) || Number.isNaN(effectiveEnd.getTime()) || effectiveStart > effectiveEnd) {
    throw new AppError("Trip start date must be on or before its end date.", 422, "INVALID_TRIP_DATE_RANGE");
  }

  const outOfRangeStop = await prisma.tripStop.findFirst({
    where: {
      trip_id: tripId,
      OR: [
        { start_date: { lt: effectiveStart } },
        { end_date: { gt: effectiveEnd } },
      ],
    },
    select: { id: true },
  });
  if (outOfRangeStop) {
    throw new AppError(
      "Trip dates cannot exclude an existing stop. Adjust the stops first.",
      409,
      "TRIP_CONTAINS_OUT_OF_RANGE_STOPS"
    );
  }

  const updated = await prisma.trip.update({
    where: { id: tripId },
    data: {
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(startDate && { start_date: new Date(startDate) }),
      ...(endDate && { end_date: new Date(endDate) }),
      ...(coverPhotoUrl !== undefined && { cover_photo_url: coverPhotoUrl }),
      ...(budgetLimit !== undefined && { budget_limit: budgetLimit }),
      ...(budgetCurrency !== undefined && { budget_currency: budgetCurrency }),
    },
  });

  return {
    id: updated.id,
    name: updated.name,
    description: updated.description,
    startDate: updated.start_date,
    endDate: updated.end_date,
    coverPhotoUrl: updated.cover_photo_url,
    budgetLimit: updated.budget_limit,
    budgetCurrency: updated.budget_currency,
  };
};

// ─── Delete Trip (soft delete) ────────────────────────────────────────────────

const deleteTrip = async (tripId, userId) => {
  await getOwnedTrip(tripId, userId);
  await prisma.trip.update({
    where: { id: tripId },
    data: { deleted_at: new Date() },
  });
};

// ─── Shared Trips ─────────────────────────────────────────────────────────────

const getMySharedTrips = async (userId, pagination = { limit: 10, offset: 0 }) => {
  const now = new Date();
  const shares = await prisma.tripShare.findMany({
    where: {
      created_by: userId,
      is_active: true,
      OR: [{ expires_at: null }, { expires_at: { gt: now } }],
      trip: { deleted_at: null },
    },
    include: { trip: true },
    skip: pagination.offset,
    take: pagination.limit,
    orderBy: { created_at: "desc" },
  });

  const total = await prisma.tripShare.count({
    where: {
      created_by: userId,
      is_active: true,
      OR: [{ expires_at: null }, { expires_at: { gt: now } }],
      trip: { deleted_at: null },
    },
  });

  const formattedTrips = shares.map(share => {
    const t = share.trip;
    return {
      id: t.id,
      name: t.name,
      description: t.description,
      startDate: t.start_date,
      endDate: t.end_date,
      coverPhotoUrl: t.cover_photo_url,
      budgetLimit: t.budget_limit,
      budgetCurrency: t.budget_currency,
      shareToken: share.share_token,
      isShared: true
    };
  });

  return { trips: formattedTrips, total };
};

const getPublicSharedTrips = async (pagination = { limit: 10, offset: 0 }) => {
  const now = new Date();
  const publicShareWhere = {
    is_active: true,
    OR: [{ expires_at: null }, { expires_at: { gt: now } }],
    trip: { deleted_at: null },
  };
  const shares = await prisma.tripShare.findMany({
    where: publicShareWhere,
    include: { trip: true },
    skip: pagination.offset,
    take: pagination.limit,
    orderBy: { created_at: "desc" },
  });

  const total = await prisma.tripShare.count({ where: publicShareWhere });

  const formattedTrips = shares.map(share => {
    const t = share.trip;
    return {
      id: t.id,
      name: t.name,
      description: t.description,
      startDate: t.start_date,
      endDate: t.end_date,
      coverPhotoUrl: t.cover_photo_url,
      budgetLimit: t.budget_limit,
      budgetCurrency: t.budget_currency,
      shareToken: share.share_token,
      isShared: true
    };
  });

  return { trips: formattedTrips, total };
};

// ─── Clone Trip ───────────────────────────────────────────────────────────────

const cloneTrip = async (tripId, userId, newStartDateStr) => {
  await getOwnedTrip(tripId, userId);

  if (typeof newStartDateStr !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(newStartDateStr)) {
    throw new AppError("A valid new start date in YYYY-MM-DD format is required.", 400, "INVALID_CLONE_START_DATE");
  }
  const newStart = new Date(`${newStartDateStr}T00:00:00.000Z`);
  if (Number.isNaN(newStart.getTime()) || newStart.toISOString().slice(0, 10) !== newStartDateStr) {
    throw new AppError("A valid new start date in YYYY-MM-DD format is required.", 400, "INVALID_CLONE_START_DATE");
  }

  const trip = await prisma.trip.findFirst({
    where: { id: tripId, deleted_at: null },
    include: {
      stops: {
        include: { trip_activities: true }
      },
      expenses: true,
    }
  });

  if (!trip) throw new AppError("Original trip not found.", 404, "TRIP_NOT_FOUND");

  const originalStart = new Date(trip.start_date);
  const diffTime = newStart.getTime() - originalStart.getTime();
  const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

  const addDays = (date, days) => {
    if (!date) return null;
    const d = new Date(date);
    d.setUTCDate(d.getUTCDate() + days);
    return d;
  };

  const newEnd = addDays(trip.end_date, diffDays);

  const cloned = await prisma.$transaction(async (tx) => {
    const newTrip = await tx.trip.create({
      data: {
        user_id: userId,
        name: `Copy of ${trip.name}`,
        description: trip.description,
        start_date: newStart,
        end_date: newEnd,
        cover_photo_url: trip.cover_photo_url,
        budget_limit: trip.budget_limit,
        budget_currency: trip.budget_currency,
      }
    });

    for (const stop of trip.stops) {
      const newStop = await tx.tripStop.create({
        data: {
          trip_id: newTrip.id,
          city_id: stop.city_id,
          stop_order: stop.stop_order,
          start_date: addDays(stop.start_date, diffDays),
          end_date: addDays(stop.end_date, diffDays),
          notes: stop.notes
        }
      });

      if (stop.trip_activities && stop.trip_activities.length > 0) {
        const activitiesData = stop.trip_activities.map(act => ({
          stop_id: newStop.id,
          activity_id: act.activity_id,
          activity_date: addDays(act.activity_date, diffDays),
          start_time: act.start_time,
          end_time: act.end_time,
          activity_order: act.activity_order,
          category: act.category,
          estimated_cost: act.estimated_cost,
          currency_code: act.currency_code,
          notes: act.notes
        }));
        await tx.tripActivity.createMany({ data: activitiesData });
      }
    }

    if (trip.expenses.length > 0) {
      const newStopIds = new Map();
      // Map original stops to their cloned rows so stop-scoped expenses remain attached.
      for (const newStop of await tx.tripStop.findMany({ where: { trip_id: newTrip.id }, select: { id: true, stop_order: true } })) {
        newStopIds.set(newStop.stop_order, newStop.id);
      }
      await tx.expense.createMany({
        data: trip.expenses.map((expense) => {
          const sourceStop = trip.stops.find((stop) => stop.id === expense.stop_id);
          return {
            trip_id: newTrip.id,
            stop_id: sourceStop ? newStopIds.get(sourceStop.stop_order) : null,
            expense_date: addDays(expense.expense_date, diffDays),
            category: expense.category,
            description: expense.description,
            amount: expense.amount,
            currency_code: expense.currency_code,
            source: expense.source,
          };
        }),
      });
    }
    return newTrip;
  });

  return { id: cloned.id, name: cloned.name };
};

module.exports = { createTrip, listTrips, getTrip, updateTrip, deleteTrip, getOwnedTrip, getMySharedTrips, getPublicSharedTrips, cloneTrip };

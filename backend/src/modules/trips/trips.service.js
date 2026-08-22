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

module.exports = { createTrip, listTrips, getTrip, updateTrip, deleteTrip, getOwnedTrip };

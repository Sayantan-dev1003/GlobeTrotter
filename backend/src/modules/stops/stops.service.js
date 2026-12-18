// src/modules/stops/stops.service.js

const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");
const { getOwnedTrip } = require("../trips/trips.service");

// ─── Validate stop dates are inside trip range ────────────────────────────────

const validateStopDates = (stop, trip) => {
  const tripStart = new Date(trip.start_date);
  const tripEnd = new Date(trip.end_date);
  const stopStart = new Date(stop.startDate);
  const stopEnd = new Date(stop.endDate);

  if (stopStart > stopEnd) {
    throw new AppError("Stop start date must be on or before its end date.", 422, "INVALID_STOP_DATE_RANGE");
  }

  if (stopStart < tripStart || stopEnd > tripEnd) {
    throw new AppError(
      "Stop dates must be within the trip date range.",
      422,
      "STOP_DATES_OUT_OF_RANGE"
    );
  }
};

// ─── Add Stop ─────────────────────────────────────────────────────────────────

const addStop = async (tripId, userId, data) => {
  const { cityId, startDate, endDate, order, notes } = data;

  const trip = await getOwnedTrip(tripId, userId);
  validateStopDates({ startDate, endDate }, trip);

  // Verify city exists
  const city = await prisma.city.findUnique({ where: { id: cityId } });
  if (!city) throw new AppError("City not found.", 404, "CITY_NOT_FOUND");

  const stop = await prisma.tripStop.create({
    data: {
      trip_id: tripId,
      city_id: cityId,
      stop_order: order,
      start_date: new Date(startDate),
      end_date: new Date(endDate),
      notes,
    },
    include: { city: { select: { id: true, name: true, country_name: true, image_url: true } } },
  });

  return {
    id: stop.id,
    tripId: stop.trip_id,
    city: stop.city,
    order: stop.stop_order,
    startDate: stop.start_date,
    endDate: stop.end_date,
    notes: stop.notes,
  };
};

// ─── Get Stop ─────────────────────────────────────────────────────────────────

const getStop = async (tripId, stopId, userId) => {
  await getOwnedTrip(tripId, userId);

  const stop = await prisma.tripStop.findFirst({
    where: { id: stopId, trip_id: tripId },
    include: {
      city: { select: { id: true, name: true, country_name: true, image_url: true } },
      trip_activities: {
        orderBy: [{ activity_date: "asc" }, { activity_order: "asc" }],
        include: {
          activity: {
            select: { id: true, name: true, type: true, image_url: true, estimated_cost: true },
          },
        },
      },
    },
  });

  if (!stop) throw new AppError("Stop not found.", 404, "STOP_NOT_FOUND");

  return {
    id: stop.id,
    tripId: stop.trip_id,
    city: stop.city,
    order: stop.stop_order,
    startDate: stop.start_date,
    endDate: stop.end_date,
    notes: stop.notes,
    activities: stop.trip_activities.map((ta) => ({
      id: ta.id,
      activityId: ta.activity_id,
      activity: ta.activity,
      activityDate: ta.activity_date,
      startTime: ta.start_time,
      endTime: ta.end_time,
      order: ta.activity_order,
      estimatedCost: ta.estimated_cost,
      currencyCode: ta.currency_code,
      notes: ta.notes,
    })),
  };
};

// ─── Update Stop ──────────────────────────────────────────────────────────────

const updateStop = async (tripId, stopId, userId, data) => {
  const trip = await getOwnedTrip(tripId, userId);

  const stop = await prisma.tripStop.findFirst({ where: { id: stopId, trip_id: tripId } });
  if (!stop) throw new AppError("Stop not found.", 404, "STOP_NOT_FOUND");

  const { startDate, endDate, notes } = data;

  const newStart = startDate ? new Date(startDate) : stop.start_date;
  const newEnd = endDate ? new Date(endDate) : stop.end_date;
  validateStopDates({ startDate: newStart, endDate: newEnd }, trip);

  const outOfRangeActivity = await prisma.tripActivity.findFirst({
    where: {
      stop_id: stopId,
      OR: [
        { activity_date: { lt: newStart } },
        { activity_date: { gt: newEnd } },
      ],
    },
    select: { id: true },
  });
  if (outOfRangeActivity) {
    throw new AppError(
      "Stop dates cannot exclude an already scheduled activity.",
      409,
      "STOP_CONTAINS_OUT_OF_RANGE_ACTIVITIES"
    );
  }

  const updated = await prisma.tripStop.update({
    where: { id: stopId },
    data: {
      ...(startDate && { start_date: new Date(startDate) }),
      ...(endDate && { end_date: new Date(endDate) }),
      ...(notes !== undefined && { notes }),
    },
  });

  return {
    id: updated.id,
    startDate: updated.start_date,
    endDate: updated.end_date,
    notes: updated.notes,
    order: updated.stop_order,
  };
};

// ─── Delete Stop ──────────────────────────────────────────────────────────────

const deleteStop = async (tripId, stopId, userId) => {
  await getOwnedTrip(tripId, userId);

  const stop = await prisma.tripStop.findFirst({ where: { id: stopId, trip_id: tripId } });
  if (!stop) throw new AppError("Stop not found.", 404, "STOP_NOT_FOUND");

  // Cascades to trip_activities (set in Prisma schema)
  await prisma.tripStop.delete({ where: { id: stopId } });
};

// ─── Reorder Stops ────────────────────────────────────────────────────────────

const reorderStops = async (tripId, userId, { stops }) => {
  await getOwnedTrip(tripId, userId);

  // Update all stop orders in a transaction
  await prisma.$transaction(
    stops.map(({ stopId, order }) =>
      prisma.tripStop.updateMany({
        where: { id: stopId, trip_id: tripId },
        data: { stop_order: order },
      })
    )
  );

  return { tripId, stops };
};

module.exports = { addStop, getStop, updateStop, deleteStop, reorderStops };

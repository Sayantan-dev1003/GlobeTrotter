// src/modules/tripActivities/tripActivities.service.js

const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");
const { getOwnedTrip } = require("../trips/trips.service");

// ─── Helper: get and verify stop belongs to trip ──────────────────────────────

const getStop = async (tripId, stopId) => {
  const stop = await prisma.tripStop.findFirst({
    where: { id: stopId, trip_id: tripId },
  });
  if (!stop) throw new AppError("Stop not found.", 404, "STOP_NOT_FOUND");
  return stop;
};

// ─── Add Activity to Stop ─────────────────────────────────────────────────────

const addActivity = async (tripId, stopId, userId, data) => {
  const { activityId, name, category, activityDate, startTime, endTime, order, estimatedCost, currencyCode, notes } = data;

  await getOwnedTrip(tripId, userId);
  const stop = await getStop(tripId, stopId);

  // Validate activityDate within stop range
  const date = new Date(activityDate);
  if (date < stop.start_date || date > stop.end_date) {
    throw new AppError(
      "Activity date must be within the stop date range.",
      422,
      "ACTIVITY_DATE_OUT_OF_RANGE"
    );
  }

  let effectiveActivityId = activityId;

  if (activityId) {
    const activity = await prisma.activity.findFirst({
      where: { id: activityId },
    });
    if (!activity) {
      effectiveActivityId = null;
    }
  }

  if (!effectiveActivityId) {
    const newMasterActivity = await prisma.activity.create({
      data: {
        city_id: stop.city_id,
        name: name || "Custom Activity",
        type: category || "ACTIVITY",
        estimated_cost: estimatedCost || 0,
        currency_code: currencyCode,
      },
    });
    effectiveActivityId = newMasterActivity.id;
  }

  const ta = await prisma.tripActivity.create({
    data: {
      stop_id: stopId,
      activity_id: effectiveActivityId,
      activity_date: new Date(activityDate),
      start_time: startTime,
      end_time: endTime,
      activity_order: order,
      estimated_cost: estimatedCost,
      currency_code: currencyCode,
      notes: notes || null,
    },
    include: {
      activity: true,
    },
  });

  return {
    id: ta.id,
    stopId: ta.stop_id,
    activityId: ta.activity_id,
    name: ta.activity?.name || name,
    category: ta.activity?.type || category || "ACTIVITY",
    type: ta.activity?.type || category || "ACTIVITY",
    activityDate: ta.activity_date,
    date: ta.activity_date,
    startTime: ta.start_time,
    endTime: ta.end_time,
    order: ta.activity_order,
    estimatedCost: ta.estimated_cost,
    currencyCode: ta.currency_code,
    notes: ta.notes,
  };
};

// ─── Update Trip Activity ─────────────────────────────────────────────────────

const updateActivity = async (tripId, stopId, tripActivityId, userId, data) => {
  await getOwnedTrip(tripId, userId);
  const stop = await getStop(tripId, stopId);

  const ta = await prisma.tripActivity.findFirst({
    where: { id: tripActivityId, stop_id: stopId },
  });
  if (!ta) throw new AppError("Trip activity not found.", 404, "TRIP_ACTIVITY_NOT_FOUND");

  const { category, activityDate, startTime, endTime, order, estimatedCost, currencyCode, notes } = data;

  // Validate new date
  if (activityDate) {
    const date = new Date(activityDate);
    if (date < stop.start_date || date > stop.end_date) {
      throw new AppError("Activity date must be within the stop date range.", 422, "ACTIVITY_DATE_OUT_OF_RANGE");
    }
  }

  if (category) {
    await prisma.activity.update({
      where: { id: ta.activity_id },
      data: { type: category },
    }).catch(() => {});
  }

  const updated = await prisma.tripActivity.update({
    where: { id: tripActivityId },
    data: {
      ...(activityDate && { activity_date: new Date(activityDate) }),
      ...(startTime !== undefined && { start_time: startTime }),
      ...(endTime !== undefined && { end_time: endTime }),
      ...(order !== undefined && { activity_order: order }),
      ...(estimatedCost !== undefined && { estimated_cost: estimatedCost }),
      ...(currencyCode !== undefined && { currency_code: currencyCode }),
      ...(notes !== undefined && { notes }),
    },
    include: {
      activity: true,
    },
  });

  return {
    id: updated.id,
    stopId: updated.stop_id,
    activityId: updated.activity_id,
    name: updated.activity?.name,
    category: updated.activity?.type || "ACTIVITY",
    type: updated.activity?.type || "ACTIVITY",
    activityDate: updated.activity_date,
    date: updated.activity_date,
    startTime: updated.start_time,
    endTime: updated.end_time,
    order: updated.activity_order,
    estimatedCost: updated.estimated_cost,
    currencyCode: updated.currency_code,
    notes: updated.notes,
  };
};

// ─── Remove Trip Activity ─────────────────────────────────────────────────────

const removeActivity = async (tripId, stopId, tripActivityId, userId) => {
  await getOwnedTrip(tripId, userId);

  const ta = await prisma.tripActivity.findFirst({
    where: { id: tripActivityId, stop_id: stopId },
  });
  if (!ta) throw new AppError("Trip activity not found.", 404, "TRIP_ACTIVITY_NOT_FOUND");

  await prisma.tripActivity.delete({ where: { id: tripActivityId } });
};

// ─── Reorder Activities ───────────────────────────────────────────────────────

const reorderActivities = async (tripId, stopId, userId, { activities }) => {
  await getOwnedTrip(tripId, userId);
  await getStop(tripId, stopId);

  await prisma.$transaction(
    activities.map(({ tripActivityId, order }) =>
      prisma.tripActivity.updateMany({
        where: { id: tripActivityId, stop_id: stopId },
        data: { activity_order: order },
      })
    )
  );

  return { stopId, activities };
};

module.exports = { addActivity, updateActivity, removeActivity, reorderActivities };

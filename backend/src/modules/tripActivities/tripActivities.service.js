// src/modules/tripActivities/tripActivities.service.js

const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");
const { getOwnedTrip } = require("../trips/trips.service");

const getStop = async (tripId, stopId) => {
  const stop = await prisma.tripStop.findFirst({
    where: { id: stopId, trip_id: tripId },
  });
  if (!stop) throw new AppError("Stop not found.", 404, "STOP_NOT_FOUND");
  return stop;
};

const toDateOnly = (value) => new Date(`${value}T00:00:00.000Z`);

const timeToSeconds = (value) => {
  if (!value) return null;
  const [hours, minutes, seconds = 0] = value.split(":").map(Number);
  return hours * 3600 + minutes * 60 + seconds;
};

const assertDateInsideStop = (date, stop) => {
  if (date < new Date(stop.start_date) || date > new Date(stop.end_date)) {
    throw new AppError(
      "Activity date must be within the stop date range.",
      422,
      "ACTIVITY_DATE_OUT_OF_RANGE"
    );
  }
};

const assertNoScheduleConflict = async (tx, { stopId, date, startTime, endTime, excludeId }) => {
  if (!startTime || !endTime) return;

  const candidates = await tx.tripActivity.findMany({
    where: {
      stop_id: stopId,
      activity_date: date,
      start_time: { not: null },
      end_time: { not: null },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true, start_time: true, end_time: true },
  });

  const newStart = timeToSeconds(startTime);
  const newEnd = timeToSeconds(endTime);
  const conflict = candidates.find((item) => {
    const existingStart = timeToSeconds(item.start_time);
    const existingEnd = timeToSeconds(item.end_time);
    return existingStart !== null && existingEnd !== null &&
      Math.max(newStart, existingStart) < Math.min(newEnd, existingEnd);
  });

  if (conflict) {
    throw new AppError(
      "This activity overlaps another scheduled activity at this stop.",
      409,
      "ACTIVITY_SCHEDULE_CONFLICT"
    );
  }
};

// Serialize schedule writes for a stop to close the race between conflict checks
// and inserts/updates. The stop row is the stable lock target in PostgreSQL.
const lockStop = async (tx, stopId) => {
  await tx.$queryRaw`SELECT "id" FROM "trip_stops" WHERE "id" = ${stopId} FOR UPDATE`;
};

const addActivity = async (tripId, stopId, userId, data) => {
  const { activityId, name, category, activityDate, startTime, endTime, order, estimatedCost, currencyCode, notes } = data;

  await getOwnedTrip(tripId, userId);
  const stop = await getStop(tripId, stopId);
  const date = toDateOnly(activityDate);
  assertDateInsideStop(date, stop);

  const result = await prisma.$transaction(async (tx) => {
    await lockStop(tx, stopId);
    const duplicateOrder = await tx.tripActivity.findFirst({
      where: { stop_id: stopId, activity_date: date, activity_order: order },
      select: { id: true },
    });
    if (duplicateOrder) {
      throw new AppError("An activity already uses this order on the selected date.", 409, "ACTIVITY_ORDER_CONFLICT");
    }
    await assertNoScheduleConflict(tx, { stopId, date, startTime, endTime });

    let effectiveActivityId = activityId;
    let masterActivity = null;

    if (activityId) {
      masterActivity = await tx.activity.findFirst({ where: { id: activityId } });
      if (!masterActivity) {
        throw new AppError("Activity not found.", 404, "ACTIVITY_NOT_FOUND");
      }
      if (masterActivity.city_id !== stop.city_id) {
        throw new AppError("Activity does not belong to this stop's city.", 422, "ACTIVITY_CITY_MISMATCH");
      }
    } else {
      masterActivity = await tx.activity.create({
        data: {
          city_id: stop.city_id,
          name: name || "Custom Activity",
          type: category || "ACTIVITY",
          estimated_cost: estimatedCost ?? 0,
          currency_code: currencyCode,
        },
      });
      effectiveActivityId = masterActivity.id;
    }

    const activity = await tx.tripActivity.create({
      data: {
        stop_id: stopId,
        activity_id: effectiveActivityId,
        activity_date: date,
        start_time: startTime,
        end_time: endTime,
        activity_order: order,
        category: category || masterActivity.category || "ACTIVITY",
        estimated_cost: estimatedCost,
        currency_code: currencyCode || masterActivity.currency_code,
        notes: notes || null,
      },
      include: { activity: true },
    });

    return activity;
  });

  return {
    id: result.id,
    stopId: result.stop_id,
    activityId: result.activity_id,
    name: result.activity?.name || name,
    category: result.category || result.activity?.category || "ACTIVITY",
    type: result.activity?.type || category || "ACTIVITY",
    activityDate: result.activity_date,
    date: result.activity_date,
    startTime: result.start_time,
    endTime: result.end_time,
    order: result.activity_order,
    estimatedCost: result.estimated_cost,
    currencyCode: result.currency_code,
    notes: result.notes,
  };
};

const updateActivity = async (tripId, stopId, tripActivityId, userId, data) => {
  await getOwnedTrip(tripId, userId);
  const stop = await getStop(tripId, stopId);

  const result = await prisma.$transaction(async (tx) => {
    await lockStop(tx, stopId);

    const existing = await tx.tripActivity.findFirst({
      where: { id: tripActivityId, stop_id: stopId },
      include: { activity: true },
    });
    if (!existing) throw new AppError("Trip activity not found.", 404, "TRIP_ACTIVITY_NOT_FOUND");

    const effectiveDate = data.activityDate ? toDateOnly(data.activityDate) : new Date(existing.activity_date);
    assertDateInsideStop(effectiveDate, stop);

    const effectiveStart = data.startTime !== undefined ? data.startTime : existing.start_time;
    const effectiveEnd = data.endTime !== undefined ? data.endTime : existing.end_time;
    if ((effectiveStart && !effectiveEnd) || (!effectiveStart && effectiveEnd)) {
      throw new AppError("startTime and endTime must be supplied together.", 400, "INVALID_ACTIVITY_TIME_RANGE");
    }
    if (effectiveStart && effectiveEnd && timeToSeconds(effectiveEnd) <= timeToSeconds(effectiveStart)) {
      throw new AppError("endTime must be later than startTime.", 400, "INVALID_ACTIVITY_TIME_RANGE");
    }

    const effectiveOrder = data.order !== undefined ? data.order : existing.activity_order;
    const orderConflict = await tx.tripActivity.findFirst({
      where: {
        stop_id: stopId,
        activity_date: effectiveDate,
        activity_order: effectiveOrder,
        id: { not: tripActivityId },
      },
      select: { id: true },
    });
    if (orderConflict) {
      throw new AppError("An activity already uses this order on the selected date.", 409, "ACTIVITY_ORDER_CONFLICT");
    }

    await assertNoScheduleConflict(tx, {
      stopId,
      date: effectiveDate,
      startTime: effectiveStart,
      endTime: effectiveEnd,
      excludeId: tripActivityId,
    });

    return tx.tripActivity.update({
      where: { id: tripActivityId },
      data: {
        ...(data.activityDate !== undefined && { activity_date: effectiveDate }),
        ...(data.startTime !== undefined && { start_time: data.startTime }),
        ...(data.endTime !== undefined && { end_time: data.endTime }),
        ...(data.order !== undefined && { activity_order: data.order }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.estimatedCost !== undefined && { estimated_cost: data.estimatedCost }),
        ...(data.currencyCode !== undefined && { currency_code: data.currencyCode }),
        ...(data.notes !== undefined && { notes: data.notes }),
      },
      include: { activity: true },
    });
  });

  return {
    id: result.id,
    stopId: result.stop_id,
    activityId: result.activity_id,
    name: result.activity?.name,
    category: result.category || result.activity?.category || "ACTIVITY",
    type: result.activity?.type || result.category || "ACTIVITY",
    activityDate: result.activity_date,
    date: result.activity_date,
    startTime: result.start_time,
    endTime: result.end_time,
    order: result.activity_order,
    estimatedCost: result.estimated_cost,
    currencyCode: result.currency_code,
    notes: result.notes,
  };
};

const removeActivity = async (tripId, stopId, tripActivityId, userId) => {
  await getOwnedTrip(tripId, userId);
  await getStop(tripId, stopId);

  const deleted = await prisma.$transaction(async (tx) => {
    await lockStop(tx, stopId);
    return tx.tripActivity.deleteMany({
      where: { id: tripActivityId, stop_id: stopId },
    });
  });
  if (deleted.count === 0) {
    throw new AppError("Trip activity not found.", 404, "TRIP_ACTIVITY_NOT_FOUND");
  }
};

const reorderActivities = async (tripId, stopId, userId, { activities }) => {
  await getOwnedTrip(tripId, userId);
  await getStop(tripId, stopId);

  const ids = activities.map((item) => item.tripActivityId);
  if (new Set(ids).size !== ids.length) {
    throw new AppError("Activity IDs must be unique.", 400, "INVALID_ACTIVITY_ORDER");
  }

  await prisma.$transaction(async (tx) => {
    await lockStop(tx, stopId);

    const found = await tx.tripActivity.findMany({
      where: { stop_id: stopId, id: { in: ids } },
      select: { id: true, activity_date: true },
    });
    if (found.length !== ids.length) {
      throw new AppError("One or more activities do not belong to this stop.", 404, "TRIP_ACTIVITY_NOT_FOUND");
    }

    const foundById = new Map(found.map((item) => [item.id, item]));
    const requestedPairs = activities.map((item) => {
      const activity = foundById.get(item.tripActivityId);
      return `${activity.activity_date.toISOString().slice(0, 10)}:${item.order}`;
    });
    if (new Set(requestedPairs).size !== requestedPairs.length) {
      throw new AppError("Activity order values must be unique per date.", 400, "INVALID_ACTIVITY_ORDER");
    }
    const requestedKeys = new Set(requestedPairs);
    const conflicts = await tx.tripActivity.findMany({
      where: {
        stop_id: stopId,
        id: { notIn: ids },
      },
      select: { activity_date: true, activity_order: true },
    });
    if (conflicts.some((item) => requestedKeys.has(`${item.activity_date.toISOString().slice(0, 10)}:${item.activity_order}`))) {
      throw new AppError("Requested activity order conflicts with an activity not included in this reorder.", 409, "ACTIVITY_ORDER_CONFLICT");
    }

    // Move all selected rows to unique temporary negative positions first,
    // then assign final values, avoiding transient unique-index collisions.
    for (let index = 0; index < ids.length; index++) {
      await tx.tripActivity.update({
        where: { id: ids[index] },
        data: { activity_order: -(index + 1) },
      });
    }
    for (let index = 0; index < ids.length; index++) {
      await tx.tripActivity.update({
        where: { id: ids[index] },
        data: { activity_order: activities[index].order },
      });
    }
  });

  return { stopId, activities };
};

module.exports = { addActivity, updateActivity, removeActivity, reorderActivities };

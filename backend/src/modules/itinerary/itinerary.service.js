// src/modules/itinerary/itinerary.service.js

const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");
const { getOwnedTrip } = require("../trips/trips.service");

// ─── Full Itinerary ───────────────────────────────────────────────────────────

const getItinerary = async (tripId, userId) => {
  const trip = await getOwnedTrip(tripId, userId);

  const stops = await prisma.tripStop.findMany({
    where: { trip_id: tripId },
    orderBy: { stop_order: "asc" },
    include: {
      city: {
        select: {
          id: true,
          name: true,
          country_name: true,
          country_code: true,
          image_url: true,
        },
      },
      trip_activities: {
        orderBy: [{ activity_date: "asc" }, { activity_order: "asc" }],
        include: {
          activity: {
            select: {
              id: true,
              name: true,
              type: true,
              image_url: true,
              description: true,
            },
          },
        },
      },
    },
  });

  return {
    trip: {
      id: trip.id,
      name: trip.name,
      description: trip.description,
      startDate: trip.start_date,
      endDate: trip.end_date,
      coverPhotoUrl: trip.cover_photo_url,
      budgetLimit: trip.budget_limit ? Number(trip.budget_limit) : null,
      budgetCurrency: trip.budget_currency || 'EUR',
    },
    stops: stops.map((stop) => ({
      id: stop.id,
      order: stop.stop_order,
      city: stop.city,
      startDate: stop.start_date,
      endDate: stop.end_date,
      notes: stop.notes,
      activities: stop.trip_activities.map((ta) => ({
        id: ta.id,
        activityId: ta.activity_id,
        name: ta.activity.name,
        type: ta.activity.type,
        category: ta.activity.type || 'ACTIVITY',
        imageUrl: ta.activity.image_url,
        date: ta.activity_date,
        activityDate: ta.activity_date,
        startTime: ta.start_time,
        endTime: ta.end_time,
        order: ta.activity_order,
        estimatedCost: ta.estimated_cost,
        currencyCode: ta.currency_code,
        notes: ta.notes,
      })),
    })),
  };
};

// ─── Calendar View — date grouped ────────────────────────────────────────────

const getCalendar = async (tripId, userId) => {
  const trip = await getOwnedTrip(tripId, userId);

  const activities = await prisma.tripActivity.findMany({
    where: {
      stop: { trip_id: tripId },
    },
    orderBy: [{ activity_date: "asc" }, { activity_order: "asc" }],
    include: {
      activity: { select: { name: true, type: true, image_url: true } },
      stop: {
        include: {
          city: { select: { id: true, name: true, country_name: true } },
        },
      },
    },
  });

  // Group by date
  const dateMap = new Map();
  for (const ta of activities) {
    const dateKey = ta.activity_date.toISOString().split("T")[0];
    if (!dateMap.has(dateKey)) {
      dateMap.set(dateKey, {
        date: dateKey,
        city: ta.stop.city,
        activities: [],
      });
    }
    dateMap.get(dateKey).activities.push({
      id: ta.id,
      name: ta.activity.name,
      type: ta.activity.type,
      imageUrl: ta.activity.image_url,
      startTime: ta.start_time,
      endTime: ta.end_time,
      estimatedCost: ta.estimated_cost,
      currencyCode: ta.currency_code,
      order: ta.activity_order,
    });
  }

  return Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));
};

module.exports = { getItinerary, getCalendar };

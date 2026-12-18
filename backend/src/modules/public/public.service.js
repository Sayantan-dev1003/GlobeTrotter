// src/modules/public/public.service.js
// Public itinerary — no auth, read-only, strips private user fields

const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");

// ─── Resolve share token → trip ───────────────────────────────────────────────

const resolveShare = async (shareToken) => {
  const share = await prisma.tripShare.findFirst({
    where: {
      share_token: shareToken,
      trip: { deleted_at: null },
    },
    include: {
      trip: {
        include: {
          stops: {
            orderBy: { stop_order: "asc" },
            include: {
              city: {
                select: { id: true, name: true, country_name: true, country_code: true, image_url: true },
              },
              trip_activities: {
                orderBy: [{ activity_date: "asc" }, { activity_order: "asc" }],
                include: {
                  activity: {
                    select: { id: true, name: true, type: true, image_url: true, description: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!share) throw new AppError("Shared itinerary not found.", 404, "SHARE_NOT_FOUND");
  if (!share.is_active) throw new AppError("This share link is no longer active.", 403, "SHARE_INACTIVE");
  if (share.expires_at && new Date(share.expires_at).getTime() <= Date.now()) {
    throw new AppError("This share link has expired.", 403, "SHARE_EXPIRED");
  }

  return share;
};

// ─── Get Public Itinerary ─────────────────────────────────────────────────────

const getPublicItinerary = async (shareToken) => {
  const share = await resolveShare(shareToken);
  const trip = share.trip;

  return {
    trip: {
      name: trip.name,
      description: trip.description,
      startDate: trip.start_date,
      endDate: trip.end_date,
      coverPhotoUrl: trip.cover_photo_url,
    },
    stops: trip.stops.map((stop) => ({
      id: stop.id,
      order: stop.stop_order,
      city: stop.city,
      startDate: stop.start_date,
      endDate: stop.end_date,
      activities: stop.trip_activities.map((ta) => ({
        id: ta.id,
        name: ta.activity.name,
        type: ta.activity.type,
        imageUrl: ta.activity.image_url,
        date: ta.activity_date,
        startTime: ta.start_time,
        endTime: ta.end_time,
        estimatedCost: ta.estimated_cost,
        currencyCode: ta.currency_code,
      })),
    })),
    actions: { canCopy: true },
  };
};

// ─── Copy Shared Trip to Authenticated User ───────────────────────────────────

const copySharedTrip = async (shareToken, userId, { name } = {}) => {
  const share = await resolveShare(shareToken);
  const sourceTrip = share.trip;

  const sourceExpenses = await prisma.expense.findMany({ where: { trip_id: sourceTrip.id } });
  const newTripName = name || `Copy of ${sourceTrip.name}`;

  // Create new trip + stops + activities in a transaction
  const newTrip = await prisma.$transaction(async (tx) => {
    const trip = await tx.trip.create({
      data: {
        user_id: userId,
        name: newTripName,
        description: sourceTrip.description,
        start_date: sourceTrip.start_date,
        end_date: sourceTrip.end_date,
        cover_photo_url: sourceTrip.cover_photo_url,
        budget_limit: sourceTrip.budget_limit,
        budget_currency: sourceTrip.budget_currency,
      },
    });

    for (const stop of sourceTrip.stops) {
      const newStop = await tx.tripStop.create({
        data: {
          trip_id: trip.id,
          city_id: stop.city_id,
          stop_order: stop.stop_order,
          start_date: stop.start_date,
          end_date: stop.end_date,
          notes: stop.notes,
        },
      });

      for (const ta of stop.trip_activities) {
        await tx.tripActivity.create({
          data: {
            stop_id: newStop.id,
            activity_id: ta.activity_id,
            activity_date: ta.activity_date,
            start_time: ta.start_time,
            end_time: ta.end_time,
            activity_order: ta.activity_order,
            category: ta.category,
            estimated_cost: ta.estimated_cost,
            currency_code: ta.currency_code,
            notes: ta.notes,
          },
        });
      }
    }

    if (sourceExpenses.length > 0) {
      const newStopIds = new Map();
      for (const newStop of await tx.tripStop.findMany({ where: { trip_id: trip.id }, select: { id: true, stop_order: true } })) {
        newStopIds.set(newStop.stop_order, newStop.id);
      }
      await tx.expense.createMany({
        data: sourceExpenses.map((expense) => {
          const sourceStop = sourceTrip.stops.find((stop) => stop.id === expense.stop_id);
          return {
            trip_id: trip.id,
            stop_id: sourceStop ? newStopIds.get(sourceStop.stop_order) : null,
            expense_date: expense.expense_date,
            category: expense.category,
            description: expense.description,
            amount: expense.amount,
            currency_code: expense.currency_code,
            source: expense.source,
          };
        }),
      });
    }

    return trip;
  });

  return { tripId: newTrip.id, name: newTrip.name };
};

module.exports = { getPublicItinerary, copySharedTrip };

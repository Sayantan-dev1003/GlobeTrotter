// src/modules/sharing/sharing.service.js

const { nanoid } = require("nanoid");
const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");
const { getOwnedTrip } = require("../trips/trips.service");
const env = require("../../config/env");

// ─── Create Share Link ────────────────────────────────────────────────────────

const createShare = async (tripId, userId, { expiresAt } = {}) => {
  await getOwnedTrip(tripId, userId);

  let share = await prisma.tripShare.findFirst({
    where: {
      trip_id: tripId,
      created_by: userId,
      is_active: true,
      OR: [{ expires_at: null }, { expires_at: { gt: new Date() } }],
    },
  });

  if (!share) {
    // Check if there is an inactive share we can reactivate
    const inactiveShare = await prisma.tripShare.findFirst({
      where: { trip_id: tripId, created_by: userId },
    });

    if (inactiveShare) {
      share = await prisma.tripShare.update({
        where: { id: inactiveShare.id },
        data: { is_active: true, expires_at: expiresAt ? new Date(expiresAt) : null },
      });
    } else {
      const share_token = nanoid(32);
      share = await prisma.tripShare.create({
        data: {
          trip_id: tripId,
          share_token,
          is_active: true,
          created_by: userId,
          expires_at: expiresAt ? new Date(expiresAt) : null,
        },
      });
    }
  }

  return {
    shareId: share.id,
    shareToken: share.share_token,
    publicUrl: `${env.APP_URL || ''}/share/${share.share_token}`,
    isActive: share.is_active,
    expiresAt: share.expires_at,
  };
};

// ─── List Share Links ─────────────────────────────────────────────────────────

const listShares = async (tripId, userId) => {
  await getOwnedTrip(tripId, userId);

  const shares = await prisma.tripShare.findMany({
    where: { trip_id: tripId },
    orderBy: { created_at: "desc" },
  });

  return shares.map((s) => ({
    id: s.id,
    shareToken: s.share_token,
    publicUrl: `${env.APP_URL}/share/${s.share_token}`,
    isActive: s.is_active,
    createdAt: s.created_at,
    expiresAt: s.expires_at,
  }));
};

// ─── Revoke Share Link ────────────────────────────────────────────────────────

const revokeShare = async (tripId, shareId, userId) => {
  await getOwnedTrip(tripId, userId);

  const share = await prisma.tripShare.findFirst({
    where: { id: shareId, trip_id: tripId },
  });
  if (!share) throw new AppError("Share link not found.", 404, "SHARE_NOT_FOUND");

  await prisma.tripShare.update({
    where: { id: shareId },
    data: { is_active: false },
  });
};

module.exports = { createShare, listShares, revokeShare };

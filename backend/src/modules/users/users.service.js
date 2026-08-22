// src/modules/users/users.service.js

const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");

// ─── Get Current User ─────────────────────────────────────────────────────────

const getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      phone_number: true,
      city: true,
      country: true,
      profile_photo_url: true,
      role: true,
      is_active: true,
      created_at: true,
      preferences: {
        select: { language_code: true },
      },
    },
  });

  if (!user) throw new AppError("User not found.", 404, "USER_NOT_FOUND");
  return user;
};

// ─── Update Profile ───────────────────────────────────────────────────────────

const updateMe = async (userId, data) => {
  const { first_name, last_name, email, phone_number, city, country, profile_photo_url } = data;

  // If changing email, check for uniqueness
  if (email) {
    const existing = await prisma.user.findFirst({
      where: { email, NOT: { id: userId } },
    });
    if (existing) {
      throw new AppError("Email is already in use.", 409, "EMAIL_ALREADY_EXISTS");
    }
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(first_name && { first_name }),
      ...(last_name && { last_name }),
      ...(email && { email }),
      ...(phone_number !== undefined && { phone_number }),
      ...(city !== undefined && { city }),
      ...(country !== undefined && { country }),
      ...(profile_photo_url !== undefined && { profile_photo_url }),
    },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      phone_number: true,
      city: true,
      country: true,
      profile_photo_url: true,
    },
  });

  return updated;
};

// ─── Update Preferences ───────────────────────────────────────────────────────

const updatePreferences = async (userId, { languageCode }) => {
  const prefs = await prisma.userPreference.upsert({
    where: { user_id: userId },
    update: { language_code: languageCode },
    create: { user_id: userId, language_code: languageCode },
  });
  return { languageCode: prefs.language_code };
};

// ─── Delete Account ───────────────────────────────────────────────────────────

const deleteMe = async (userId) => {
  // Cascade deletes handle trips, preferences, saved destinations
  await prisma.user.delete({ where: { id: userId } });
};

module.exports = { getMe, updateMe, updatePreferences, deleteMe };

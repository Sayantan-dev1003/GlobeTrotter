// src/modules/savedDestinations/savedDestinations.service.js

const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");

const addSavedDestination = async (userId, { cityId }) => {
  const city = await prisma.city.findUnique({ where: { id: cityId } });
  if (!city) throw new AppError("City not found.", 404, "CITY_NOT_FOUND");

  await prisma.savedDestination.upsert({
    where: { user_id_city_id: { user_id: userId, city_id: cityId } },
    update: {},
    create: { user_id: userId, city_id: cityId },
  });

  return { cityId, saved: true };
};

const listSavedDestinations = async (userId) => {
  const saved = await prisma.savedDestination.findMany({
    where: { user_id: userId },
    orderBy: { created_at: "desc" },
    include: {
      city: {
        select: {
          id: true,
          name: true,
          country_name: true,
          country_code: true,
          image_url: true,
          cost_index: true,
          popularity_score: true,
          description: true,
        },
      },
    },
  });

  return saved.map((s) => ({ ...s.city, savedAt: s.created_at }));
};

const removeSavedDestination = async (userId, cityId) => {
  const record = await prisma.savedDestination.findFirst({
    where: { user_id: userId, city_id: cityId },
  });
  if (!record) throw new AppError("Saved destination not found.", 404, "NOT_FOUND");

  await prisma.savedDestination.delete({
    where: { user_id_city_id: { user_id: userId, city_id: cityId } },
  });
};

module.exports = { addSavedDestination, listSavedDestinations, removeSavedDestination };

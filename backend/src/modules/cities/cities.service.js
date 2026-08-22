// src/modules/cities/cities.service.js

const prisma = require("../../config/prisma");
const AppError = require("../../utils/AppError");

// ─── Search Cities ────────────────────────────────────────────────────────────

const searchCities = async (query, pagination) => {
  const { q, country, region, minCostIndex, maxCostIndex, sort } = query;

  const where = {
    ...(q && { name: { contains: q, mode: "insensitive" } }),
    ...(country && { country_name: { contains: country, mode: "insensitive" } }),
    ...(region && { region_name: { contains: region, mode: "insensitive" } }),
    ...(minCostIndex || maxCostIndex
      ? {
          cost_index: {
            ...(minCostIndex && { gte: parseFloat(minCostIndex) }),
            ...(maxCostIndex && { lte: parseFloat(maxCostIndex) }),
          },
        }
      : {}),
  };

  const orderBy =
    sort === "cost"
      ? { cost_index: "asc" }
      : sort === "-cost"
      ? { cost_index: "desc" }
      : sort === "name"
      ? { name: "asc" }
      : { popularity_score: "desc" };

  const [cities, total] = await Promise.all([
    prisma.city.findMany({
      where,
      orderBy,
      skip: pagination.skip,
      take: pagination.take,
      select: {
        id: true,
        name: true,
        country_name: true,
        country_code: true,
        region_name: true,
        cost_index: true,
        popularity_score: true,
        image_url: true,
        description: true,
        latitude: true,
        longitude: true,
      },
    }),
    prisma.city.count({ where }),
  ]);

  return { cities, total };
};

// ─── Get City ─────────────────────────────────────────────────────────────────

const getCity = async (cityId) => {
  const city = await prisma.city.findUnique({
    where: { id: cityId },
    select: {
      id: true,
      name: true,
      country_name: true,
      country_code: true,
      region_name: true,
      description: true,
      image_url: true,
      cost_index: true,
      popularity_score: true,
      latitude: true,
      longitude: true,
    },
  });

  if (!city) throw new AppError("City not found.", 404, "CITY_NOT_FOUND");
  return city;
};

module.exports = { searchCities, getCity };

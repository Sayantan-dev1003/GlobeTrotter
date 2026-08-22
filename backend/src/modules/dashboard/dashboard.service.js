// src/modules/dashboard/dashboard.service.js

const prisma = require("../../config/prisma");

const getDashboard = async (userId) => {
  const selectedCityNames = [
    'Maldives', 'Bali', 'Singapore', 'Paris', 'London', 
    'Tokyo', 'Istanbul', 'Dubai', 'Vienna', 'Amsterdam', 
    'New York City', 'Sydney'
  ];

  // Run queries in parallel for performance
  const [user, topRegionalSelections, topActivities, savedDestinations, trips] = await Promise.all([
    // User basic info
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, first_name: true, last_name: true, profile_photo_url: true, email: true },
    }),

    // Top Regional Selections
    prisma.city.findMany({
      where: { name: { in: selectedCityNames } },
      select: {
        id: true,
        name: true,
        country_name: true,
        image_url: true,
        cost_index: true,
        popularity_score: true,
      },
    }),

    // Top Activities
    prisma.activity.findMany({
      take: 10,
      orderBy: { popularity_score: "desc" },
      select: {
        id: true,
        name: true,
        image_url: true,
        city: {
          select: {
            name: true,
            country_name: true
          }
        }
      }
    }),

    // Saved Destinations
    prisma.savedDestination.findMany({
      where: { user_id: userId },
      include: {
        city: {
          select: {
            id: true,
            name: true,
            country_name: true,
            image_url: true,
          }
        }
      }
    }),

    // Trips
    prisma.trip.findMany({
      where: { user_id: userId, deleted_at: null },
      orderBy: { start_date: "asc" },
      select: {
        id: true,
        name: true,
        description: true,
        start_date: true,
        end_date: true,
        cover_photo_url: true,
        budget_currency: true,
        budget_limit: true,
      }
    })
  ]);

  return {
    user,
    topRegionalSelections,
    topActivities,
    savedDestinations,
    trips
  };
};

module.exports = { getDashboard };

// GlobeTrotter — Database Seed
// Seeds cities and activities master data

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const cities = [
  {
    name: "Paris",
    country_name: "France",
    country_code: "FR",
    region_name: "Île-de-France",
    description:
      "The City of Light, famous for the Eiffel Tower, world-class cuisine, and iconic art museums.",
    image_url:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800",
    cost_index: 82.5,
    popularity_score: 97.2,
    latitude: 48.8566,
    longitude: 2.3522,
  },
  {
    name: "Tokyo",
    country_name: "Japan",
    country_code: "JP",
    region_name: "Kantō",
    description:
      "A dazzling metropolis blending ultramodern technology with ancient temples and vibrant street food culture.",
    image_url:
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800",
    cost_index: 74.8,
    popularity_score: 96.5,
    latitude: 35.6762,
    longitude: 139.6503,
  },
  {
    name: "Rome",
    country_name: "Italy",
    country_code: "IT",
    region_name: "Lazio",
    description:
      "The Eternal City, home to the Colosseum, Vatican, and 2,500 years of history at every corner.",
    image_url:
      "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800",
    cost_index: 68.3,
    popularity_score: 95.1,
    latitude: 41.9028,
    longitude: 12.4964,
  },
  {
    name: "New York City",
    country_name: "United States",
    country_code: "US",
    region_name: "North America",
    description:
      "The city that never sleeps — world-famous skyline, Broadway shows, and limitless culture.",
    image_url:
      "https://images.unsplash.com/photo-1485739020470-e3a0a78ba266?w=800",
    cost_index: 91.4,
    popularity_score: 98.0,
    latitude: 40.7128,
    longitude: -74.006,
  },
  {
    name: "Barcelona",
    country_name: "Spain",
    country_code: "ES",
    region_name: "Catalonia",
    description:
      "Gaudí's masterpieces, stunning beaches, and a vibrant Mediterranean food scene.",
    image_url:
      "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800",
    cost_index: 63.7,
    popularity_score: 94.8,
    latitude: 41.3851,
    longitude: 2.1734,
  },
  {
    name: "Bali",
    country_name: "Indonesia",
    country_code: "ID",
    region_name: "Southeast Asia",
    description:
      "Tropical paradise with terraced rice fields, Hindu temples, and world-class surf beaches.",
    image_url:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800",
    cost_index: 35.2,
    popularity_score: 93.4,
    latitude: -8.3405,
    longitude: 115.092,
  },
  {
    name: "London",
    country_name: "United Kingdom",
    country_code: "GB",
    region_name: "England",
    description:
      "A global hub of history, culture, and innovation — from Buckingham Palace to the Tate Modern.",
    image_url:
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800",
    cost_index: 89.2,
    popularity_score: 96.9,
    latitude: 51.5074,
    longitude: -0.1278,
  },
  {
    name: "Amsterdam",
    country_name: "Netherlands",
    country_code: "NL",
    region_name: "North Holland",
    description:
      "Charming canal city with world-class museums, vibrant nightlife, and cycling culture.",
    image_url:
      "https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?w=800",
    cost_index: 78.4,
    popularity_score: 92.6,
    latitude: 52.3676,
    longitude: 4.9041,
  },
  {
    name: "Dubai",
    country_name: "United Arab Emirates",
    country_code: "AE",
    region_name: "Middle East",
    description:
      "A city of superlatives — tallest building, largest mall, and a desert skyline unlike any other.",
    image_url:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800",
    cost_index: 85.6,
    popularity_score: 91.3,
    latitude: 25.2048,
    longitude: 55.2708,
  },
  {
    name: "Sydney",
    country_name: "Australia",
    country_code: "AU",
    region_name: "Oceania",
    description:
      "Iconic Opera House, Bondi Beach, and a laid-back harbour city lifestyle.",
    image_url:
      "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800",
    cost_index: 80.1,
    popularity_score: 90.7,
    latitude: -33.8688,
    longitude: 151.2093,
  },
  {
    name: "Prague",
    country_name: "Czech Republic",
    country_code: "CZ",
    region_name: "Central Europe",
    description:
      "The City of a Hundred Spires — medieval architecture, cobblestone streets, and excellent beer.",
    image_url:
      "https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=800",
    cost_index: 48.9,
    popularity_score: 89.4,
    latitude: 50.0755,
    longitude: 14.4378,
  },
  {
    name: "Santorini",
    country_name: "Greece",
    country_code: "GR",
    region_name: "Aegean Islands",
    description:
      "Iconic white-and-blue architecture perched on volcanic caldera cliffs above the Aegean Sea.",
    image_url:
      "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800",
    cost_index: 72.6,
    popularity_score: 94.1,
    latitude: 36.3932,
    longitude: 25.4615,
  },
  {
    name: "Kyoto",
    country_name: "Japan",
    country_code: "JP",
    region_name: "Kansai",
    description:
      "Japan's ancient capital — thousands of classical Buddhist temples, gardens, and geisha districts.",
    image_url:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800",
    cost_index: 69.3,
    popularity_score: 95.8,
    latitude: 35.0116,
    longitude: 135.7681,
  },
  {
    name: "Marrakech",
    country_name: "Morocco",
    country_code: "MA",
    region_name: "North Africa",
    description:
      "A sensory feast of vibrant souks, riads, and the bustling Djemaa el-Fna square.",
    image_url:
      "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800",
    cost_index: 32.7,
    popularity_score: 88.6,
    latitude: 31.6295,
    longitude: -7.9811,
  },
  {
    name: "Singapore",
    country_name: "Singapore",
    country_code: "SG",
    region_name: "Southeast Asia",
    description:
      "A gleaming city-state of futuristic gardens, hawker food paradise, and incredible diversity.",
    image_url:
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800",
    cost_index: 77.9,
    popularity_score: 91.8,
    latitude: 1.3521,
    longitude: 103.8198,
  },
  {
    name: "Istanbul",
    country_name: "Turkey",
    country_code: "TR",
    region_name: "Eurasia",
    description:
      "Where East meets West — ancient bazaars, the Blue Mosque, and breathtaking Bosphorus views.",
    image_url:
      "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800",
    cost_index: 41.5,
    popularity_score: 92.3,
    latitude: 41.0082,
    longitude: 28.9784,
  },
  {
    name: "Cape Town",
    country_name: "South Africa",
    country_code: "ZA",
    region_name: "Africa",
    description:
      "Dramatic Table Mountain backdrop, world-class wine estates, and pristine Atlantic coastline.",
    image_url:
      "https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?w=800",
    cost_index: 38.4,
    popularity_score: 89.9,
    latitude: -33.9249,
    longitude: 18.4241,
  },
  {
    name: "Lisbon",
    country_name: "Portugal",
    country_code: "PT",
    region_name: "Iberian Peninsula",
    description:
      "Hilly coastal city with colorful tiled buildings, tram rides, and incredible pastel de nata.",
    image_url:
      "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800",
    cost_index: 55.8,
    popularity_score: 91.0,
    latitude: 38.7223,
    longitude: -9.1393,
  },
  {
    name: "Maldives",
    country_name: "Maldives",
    country_code: "MV",
    region_name: "South Asia",
    description:
      "Overwater bungalows, crystal-clear lagoons, and some of the world's best coral reefs.",
    image_url:
      "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800",
    cost_index: 95.0,
    popularity_score: 93.6,
    latitude: 3.2028,
    longitude: 73.2207,
  },
  {
    name: "Vienna",
    country_name: "Austria",
    country_code: "AT",
    region_name: "Central Europe",
    description:
      "Imperial palaces, world-class opera, Sachertorte, and the birthplace of Beethoven's legacy.",
    image_url:
      "https://images.unsplash.com/photo-1516550893923-42d28e5677af?w=800",
    cost_index: 73.2,
    popularity_score: 90.4,
    latitude: 48.2082,
    longitude: 16.3738,
  },
];

const activitiesData = [
  // Paris
  {
    cityName: "Paris",
    activities: [
      {
        name: "Eiffel Tower Visit",
        type: "LANDMARK",
        description:
          "Ascend the iconic iron lattice tower for panoramic views of Paris.",
        image_url:
          "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=800",
        estimated_cost: 28.3,
        currency_code: "EUR",
        duration_minutes: 120,
        popularity_score: 99,
      },
      {
        name: "Louvre Museum",
        type: "MUSEUM",
        description:
          "World's largest art museum — home to the Mona Lisa and Venus de Milo.",
        image_url:
          "https://images.unsplash.com/photo-1565099824688-e93eb20fe622?w=800",
        estimated_cost: 22.0,
        currency_code: "EUR",
        duration_minutes: 240,
        popularity_score: 97,
      },
      {
        name: "Montmartre Walking Tour",
        type: "TOUR",
        description:
          "Explore the bohemian hilltop village and the Sacré-Cœur Basilica.",
        image_url:
          "https://images.unsplash.com/photo-1546874177-9e664107314e?w=800",
        estimated_cost: 0,
        currency_code: "EUR",
        duration_minutes: 150,
        popularity_score: 88,
      },
      {
        name: "Seine River Cruise",
        type: "CRUISE",
        description:
          "Glide past Notre-Dame, the Eiffel Tower, and the Louvre from the water.",
        image_url:
          "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800",
        estimated_cost: 15.0,
        currency_code: "EUR",
        duration_minutes: 60,
        popularity_score: 91,
      },
      {
        name: "Musée d'Orsay",
        type: "MUSEUM",
        description:
          "Impressionist masterpieces by Monet, Renoir, and Van Gogh in a stunning railway station.",
        image_url:
          "https://images.unsplash.com/photo-1576613109753-27804de2cba8?w=800",
        estimated_cost: 16.0,
        currency_code: "EUR",
        duration_minutes: 180,
        popularity_score: 93,
      },
    ],
  },
  // Tokyo
  {
    cityName: "Tokyo",
    activities: [
      {
        name: "Shibuya Crossing Experience",
        type: "LANDMARK",
        description:
          "Cross the world's busiest pedestrian intersection at the iconic scramble.",
        image_url:
          "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800",
        estimated_cost: 0,
        currency_code: "JPY",
        duration_minutes: 30,
        popularity_score: 95,
      },
      {
        name: "Senso-ji Temple Visit",
        type: "TEMPLE",
        description:
          "Tokyo's oldest temple in the heart of historic Asakusa district.",
        image_url:
          "https://images.unsplash.com/photo-1492571350019-22de08371fd3?w=800",
        estimated_cost: 0,
        currency_code: "JPY",
        duration_minutes: 90,
        popularity_score: 96,
      },
      {
        name: "Tokyo Skytree",
        type: "LANDMARK",
        description:
          "Ascend the world's tallest tower for breathtaking city panoramas.",
        image_url:
          "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800",
        estimated_cost: 2100,
        currency_code: "JPY",
        duration_minutes: 120,
        popularity_score: 89,
      },
      {
        name: "Tsukiji Fish Market Tour",
        type: "FOOD",
        description:
          "Explore the world's most famous fish market and savor ultra-fresh sushi.",
        image_url:
          "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800",
        estimated_cost: 3000,
        currency_code: "JPY",
        duration_minutes: 120,
        popularity_score: 90,
      },
      {
        name: "Akihabara Electronics District",
        type: "SHOPPING",
        description:
          "Geek heaven — anime, manga, electronics, and retro gaming stores.",
        image_url:
          "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800",
        estimated_cost: 0,
        currency_code: "JPY",
        duration_minutes: 180,
        popularity_score: 87,
      },
    ],
  },
  // Rome
  {
    cityName: "Rome",
    activities: [
      {
        name: "Colosseum & Forum Tour",
        type: "LANDMARK",
        description:
          "Step inside the ancient amphitheatre and walk through the Roman Forum.",
        image_url:
          "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800",
        estimated_cost: 18.0,
        currency_code: "EUR",
        duration_minutes: 180,
        popularity_score: 99,
      },
      {
        name: "Vatican Museums & Sistine Chapel",
        type: "MUSEUM",
        description:
          "Michelangelo's breathtaking ceiling and the world's greatest art collection.",
        image_url:
          "https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800",
        estimated_cost: 20.0,
        currency_code: "EUR",
        duration_minutes: 240,
        popularity_score: 98,
      },
      {
        name: "Trevi Fountain Visit",
        type: "LANDMARK",
        description:
          "Toss a coin in the world's most famous fountain and make a wish.",
        image_url:
          "https://images.unsplash.com/photo-1555992457-b541573b8173?w=800",
        estimated_cost: 0,
        currency_code: "EUR",
        duration_minutes: 45,
        popularity_score: 96,
      },
      {
        name: "Pasta Making Class",
        type: "FOOD",
        description:
          "Learn to make fresh tagliatelle and carbonara from a Roman chef.",
        image_url:
          "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800",
        estimated_cost: 75.0,
        currency_code: "EUR",
        duration_minutes: 180,
        popularity_score: 88,
      },
    ],
  },
  // New York City
  {
    cityName: "New York City",
    activities: [
      {
        name: "Statue of Liberty & Ellis Island",
        type: "LANDMARK",
        description:
          "Ferry to Liberty Island and explore America's most iconic monument.",
        image_url:
          "https://images.unsplash.com/photo-1485739020470-e3a0a78ba266?w=800",
        estimated_cost: 24.5,
        currency_code: "USD",
        duration_minutes: 240,
        popularity_score: 97,
      },
      {
        name: "Central Park Bike Tour",
        type: "OUTDOOR",
        description:
          "Cycle through 843 acres of green space in the heart of Manhattan.",
        image_url:
          "https://images.unsplash.com/photo-1563822249548-9a72b6353cd1?w=800",
        estimated_cost: 45.0,
        currency_code: "USD",
        duration_minutes: 150,
        popularity_score: 91,
      },
      {
        name: "Empire State Building",
        type: "LANDMARK",
        description:
          "Iconic Art Deco skyscraper with stunning 360° views from the 86th floor.",
        image_url:
          "https://images.unsplash.com/photo-1500916434205-0c77489c6cf7?w=800",
        estimated_cost: 42.0,
        currency_code: "USD",
        duration_minutes: 90,
        popularity_score: 94,
      },
      {
        name: "Broadway Show",
        type: "ENTERTAINMENT",
        description:
          "Experience the magic of live theatre on the world's most famous stage.",
        image_url:
          "https://images.unsplash.com/photo-1503095396549-807759245b35?w=800",
        estimated_cost: 120.0,
        currency_code: "USD",
        duration_minutes: 150,
        popularity_score: 95,
      },
    ],
  },
  // Barcelona
  {
    cityName: "Barcelona",
    activities: [
      {
        name: "Sagrada Família",
        type: "LANDMARK",
        description:
          "Gaudí's unfinished masterpiece — a breathtaking basilica unlike any other.",
        image_url:
          "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800",
        estimated_cost: 26.0,
        currency_code: "EUR",
        duration_minutes: 150,
        popularity_score: 99,
      },
      {
        name: "Park Güell Tour",
        type: "OUTDOOR",
        description:
          "Mosaic terraces, gingerbread buildings, and panoramic city views.",
        image_url:
          "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
        estimated_cost: 10.0,
        currency_code: "EUR",
        duration_minutes: 120,
        popularity_score: 93,
      },
      {
        name: "Gothic Quarter Walking Tour",
        type: "TOUR",
        description:
          "Wander through Barcelona's medieval heart and hidden Roman ruins.",
        image_url:
          "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800",
        estimated_cost: 15.0,
        currency_code: "EUR",
        duration_minutes: 120,
        popularity_score: 89,
      },
    ],
  },
];

async function main() {
  console.log("🌍 Seeding GlobeTrotter database...\n");

  // Seed Cities
  const cityRecords = {};
  for (const cityData of cities) {
    let city = await prisma.city.findFirst({
      where: { name: cityData.name, country_name: cityData.country_name },
    });
    if (!city) {
      city = await prisma.city.create({ data: cityData });
    }
    cityRecords[cityData.name] = city.id;
    console.log(`  ✅ City: ${city.name}, ${city.country_name}`);
  }

  console.log("\n  Seeding activities...\n");

  // Seed Activities
  for (const { cityName, activities } of activitiesData) {
    const cityId = cityRecords[cityName];
    if (!cityId) {
      console.warn(`  ⚠️  City not found: ${cityName}`);
      continue;
    }
    for (const activityData of activities) {
      const existing = await prisma.activity.findFirst({
        where: { city_id: cityId, name: activityData.name },
      });
      if (!existing) {
        await prisma.activity.create({
          data: { ...activityData, city_id: cityId },
        });
      }
      console.log(`  ✅ Activity: ${activityData.name} (${cityName})`);
    }
  }

  console.log("\n🎉 Seed complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

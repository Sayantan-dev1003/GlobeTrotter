// src/config/swagger.js
// OpenAPI 3.0 specification for GlobeTrotter REST API

const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "GlobeTrotter REST API",
      version: "1.0.0",
      description:
        "Full API documentation for GlobeTrotter backend built with Node.js, Express, PostgreSQL (Neon) & Prisma ORM.",
      contact: {
        name: "GlobeTrotter Dev Team",
      },
    },
    servers: [
      {
        url: "http://localhost:3000/api/v1",
        description: "Local Development Server",
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "access_token",
          description: "HTTP-Only Cookie containing JWT access_token set upon Login/Signup.",
        },
      },
    },
    security: [
      {
        cookieAuth: [],
      },
    ],
  },
  apis: ["./src/routes/*.js", "./src/modules/**/*.routes.js"],
};

const openApiSpec = {
  openapi: "3.0.0",
  info: {
    title: "GlobeTrotter REST API",
    version: "1.0.0",
    description:
      "Interactive API documentation for GlobeTrotter Backend. Features authentication via HTTP-only cookie, trip management, itinerary building, budget breakdown, city & activity discovery, public sharing, and admin analytics.",
  },
  servers: [
    {
      url: "/api/v1",
      description: "API Version 1 Base Endpoint",
    },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "access_token",
        description: "HTTP-Only Cookie authentication (`access_token`). Set automatically after login or signup.",
      },
    },
  },
  security: [
    {
      cookieAuth: [],
    },
  ],
  tags: [
    { name: "Health", description: "API Status & DB connectivity" },
    { name: "Auth", description: "User Registration, Login, Logout, Password Reset" },
    { name: "Users", description: "User Profile, Preferences & Account Management" },
    { name: "Dashboard", description: "Combined Dashboard Widgets Data" },
    { name: "Cities", description: "Master Cities Discovery & Search" },
    { name: "Activities", description: "Master Activities Discovery & Search" },
    { name: "Trips", description: "Trip Creation & Management" },
    { name: "Stops", description: "Multi-city Stop Management inside Trips" },
    { name: "Trip Activities", description: "Assigning and reordering activities within trip stops" },
    { name: "Itinerary", description: "Full Nested Itinerary and Calendar Timeline Views" },
    { name: "Budget", description: "Budget calculations, Category breakdowns & Limits" },
    { name: "Expenses", description: "Trip expense tracking CRUD" },
    { name: "Sharing", description: "Managing public share links" },
    { name: "Public", description: "Read-only public itineraries & Copying shared trips" },
    { name: "Saved Destinations", description: "Bookmarking cities for later" },
    { name: "Admin", description: "Platform analytics & User management (Admin only)" },
  ],
  paths: {
    "/health": {
      get: {
        security: [],
        tags: ["Health"],
        summary: "Check API and Database Health",
        responses: {
          200: { description: "API is healthy" },
        },
      },
    },
    "/auth/signup": {
      post: {
        security: [],
        tags: ["Auth"],
        summary: "Register new user account",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["first_name", "last_name", "email", "password"],
                properties: {
                  first_name: { type: "string", example: "John" },
                  last_name: { type: "string", example: "Doe" },
                  email: { type: "string", example: "john@example.com" },
                  password: { type: "string", example: "Password123!" },
                  phone_number: { type: "string", example: "+1234567890" },
                  city: { type: "string", example: "New York" },
                  country: { type: "string", example: "USA" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Account created successfully, HTTP-only cookie set" },
          400: { description: "Validation Error" },
          409: { description: "Email already exists" },
        },
      },
    },
    "/auth/login": {
      post: {
        security: [],
        tags: ["Auth"],
        summary: "User Login",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", example: "john@example.com" },
                  password: { type: "string", example: "Password123!" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Logged in successfully, HTTP-only cookie set" },
          401: { description: "Invalid Credentials" },
        },
      },
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "User Logout",
        responses: {
          200: { description: "Cookie cleared" },
        },
      },
    },
    "/auth/forgot-password": {
      post: {
        security: [],
        tags: ["Auth"],
        summary: "Request Password Reset Email",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email"],
                properties: {
                  email: { type: "string", example: "john@example.com" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Reset instructions sent if email exists" },
        },
      },
    },
    "/auth/reset-password": {
      post: {
        security: [],
        tags: ["Auth"],
        summary: "Reset Password using Token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["token", "newPassword"],
                properties: {
                  token: { type: "string", example: "reset-token-here" },
                  newPassword: { type: "string", example: "NewPassword123!" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Password reset successful" },
          400: { description: "Invalid or expired token" },
        },
      },
    },
    "/users/me": {
      get: {
        tags: ["Users"],
        summary: "Get current authenticated user profile",
        responses: {
          200: { description: "User Profile Data" },
          401: { description: "Unauthorized" },
        },
      },
      patch: {
        tags: ["Users"],
        summary: "Update current user profile",
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  first_name: { type: "string" },
                  last_name: { type: "string" },
                  email: { type: "string" },
                  phone_number: { type: "string" },
                  city: { type: "string" },
                  country: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Profile updated" },
        },
      },
      delete: {
        tags: ["Users"],
        summary: "Delete account",
        responses: {
          204: { description: "Account deleted" },
        },
      },
    },
    "/users/me/preferences": {
      patch: {
        tags: ["Users"],
        summary: "Update user preferences (e.g. language)",
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["languageCode"],
                properties: {
                  languageCode: { type: "string", example: "en" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Preferences updated" },
        },
      },
    },
    "/dashboard": {
      get: {
        tags: ["Dashboard"],
        summary: "Get main dashboard data (recent trips, upcoming trips, recommended cities, budget highlights)",
        responses: {
          200: { description: "Combined dashboard data payload" },
        },
      },
    },
    "/cities/search": {
      get: {
        security: [],
        tags: ["Cities"],
        summary: "Search & filter cities master data",
        parameters: [
          { name: "q", in: "query", schema: { type: "string" }, description: "Search term" },
          { name: "country", in: "query", schema: { type: "string" } },
          { name: "region", in: "query", schema: { type: "string" } },
          { name: "minCostIndex", in: "query", schema: { type: "number" } },
          { name: "maxCostIndex", in: "query", schema: { type: "number" } },
          { name: "sort", in: "query", schema: { type: "string", enum: ["popularity", "-cost", "cost", "name"] } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
        ],
        responses: {
          200: { description: "List of cities with pagination meta" },
        },
      },
    },
    "/cities/{cityId}": {
      get: {
        security: [],
        tags: ["Cities"],
        summary: "Get single city by ID",
        parameters: [{ name: "cityId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "City details" },
          404: { description: "City not found" },
        },
      },
    },
    "/activities/search": {
      get: {
        security: [],
        tags: ["Activities"],
        summary: "Search & filter activities master data",
        parameters: [
          { name: "q", in: "query", schema: { type: "string" } },
          { name: "cityId", in: "query", schema: { type: "string" } },
          { name: "type", in: "query", schema: { type: "string" } },
          { name: "minCost", in: "query", schema: { type: "number" } },
          { name: "maxCost", in: "query", schema: { type: "number" } },
          { name: "minDuration", in: "query", schema: { type: "integer" } },
          { name: "maxDuration", in: "query", schema: { type: "integer" } },
          { name: "sort", in: "query", schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
        ],
        responses: {
          200: { description: "List of activities with pagination meta" },
        },
      },
    },
    "/activities/{activityId}": {
      get: {
        security: [],
        tags: ["Activities"],
        summary: "Get single activity by ID",
        parameters: [{ name: "activityId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Activity details" },
        },
      },
    },
    "/trips": {
      get: {
        tags: ["Trips"],
        summary: "List authenticated user's trips",
        parameters: [
          { name: "status", in: "query", schema: { type: "string", enum: ["upcoming", "past", "ongoing"] } },
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "sort", in: "query", schema: { type: "string", enum: ["-startDate", "updated_at"] } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
        ],
        responses: {
          200: { description: "User trips list" },
        },
      },
      post: {
        tags: ["Trips"],
        summary: "Create a new trip",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "startDate", "endDate"],
                properties: {
                  name: { type: "string", example: "Europe Exploration" },
                  description: { type: "string", example: "Multi-city European trip" },
                  startDate: { type: "string", example: "2026-09-01" },
                  endDate: { type: "string", example: "2026-09-15" },
                  coverPhotoUrl: { type: "string" },
                  budgetLimit: { type: "number", example: 2500 },
                  budgetCurrency: { type: "string", example: "EUR" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Trip created successfully" },
        },
      },
    },
    "/trips/{tripId}": {
      get: {
        tags: ["Trips"],
        summary: "Get trip details",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Trip detail" },
          404: { description: "Trip not found" },
        },
      },
      patch: {
        tags: ["Trips"],
        summary: "Update trip",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  description: { type: "string" },
                  startDate: { type: "string" },
                  endDate: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Trip updated" },
        },
      },
      delete: {
        tags: ["Trips"],
        summary: "Delete trip (soft delete)",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          204: { description: "Trip deleted" },
        },
      },
    },
    "/trips/{tripId}/stops": {
      post: {
        tags: ["Stops"],
        summary: "Add a city stop to trip",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["cityId", "startDate", "endDate", "order"],
                properties: {
                  cityId: { type: "string" },
                  startDate: { type: "string", example: "2026-09-01" },
                  endDate: { type: "string", example: "2026-09-05" },
                  order: { type: "integer", example: 1 },
                  notes: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Stop added" },
        },
      },
    },
    "/trips/{tripId}/stops/reorder": {
      patch: {
        tags: ["Stops"],
        summary: "Reorder stops within trip",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["stops"],
                properties: {
                  stops: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        stopId: { type: "string" },
                        order: { type: "integer" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Stops reordered" },
        },
      },
    },
    "/trips/{tripId}/stops/{stopId}": {
      get: {
        tags: ["Stops"],
        summary: "Get single stop with activities",
        parameters: [
          { name: "tripId", in: "path", required: true, schema: { type: "string" } },
          { name: "stopId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { 200: { description: "Stop details" } },
      },
      patch: {
        tags: ["Stops"],
        summary: "Update stop dates/notes",
        parameters: [
          { name: "tripId", in: "path", required: true, schema: { type: "string" } },
          { name: "stopId", in: "path", required: true, schema: { type: "string" } },
        ],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  startDate: { type: "string" },
                  endDate: { type: "string" },
                  notes: { type: "string" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Stop updated" } },
      },
      delete: {
        tags: ["Stops"],
        summary: "Delete stop",
        parameters: [
          { name: "tripId", in: "path", required: true, schema: { type: "string" } },
          { name: "stopId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { 204: { description: "Stop deleted" } },
      },
    },
    "/trips/{tripId}/stops/{stopId}/activities": {
      post: {
        tags: ["Trip Activities"],
        summary: "Add activity to a trip stop",
        parameters: [
          { name: "tripId", in: "path", required: true, schema: { type: "string" } },
          { name: "stopId", in: "path", required: true, schema: { type: "string" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["activityId", "activityDate", "order"],
                properties: {
                  activityId: { type: "string" },
                  activityDate: { type: "string", example: "2026-09-02" },
                  startTime: { type: "string", example: "10:00:00" },
                  endTime: { type: "string", example: "13:00:00" },
                  order: { type: "integer", example: 1 },
                  estimatedCost: { type: "number" },
                  currencyCode: { type: "string", example: "EUR" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Activity added to stop" } },
      },
    },
    "/trips/{tripId}/stops/{stopId}/activities/reorder": {
      patch: {
        tags: ["Trip Activities"],
        summary: "Reorder activities within stop",
        parameters: [
          { name: "tripId", in: "path", required: true, schema: { type: "string" } },
          { name: "stopId", in: "path", required: true, schema: { type: "string" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["activities"],
                properties: {
                  activities: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        tripActivityId: { type: "string" },
                        order: { type: "integer" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Activities reordered" } },
      },
    },
    "/trips/{tripId}/stops/{stopId}/activities/{tripActivityId}": {
      patch: {
        tags: ["Trip Activities"],
        summary: "Update scheduled activity",
        parameters: [
          { name: "tripId", in: "path", required: true, schema: { type: "string" } },
          { name: "stopId", in: "path", required: true, schema: { type: "string" } },
          { name: "tripActivityId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { 200: { description: "Trip activity updated" } },
      },
      delete: {
        tags: ["Trip Activities"],
        summary: "Remove activity from stop",
        parameters: [
          { name: "tripId", in: "path", required: true, schema: { type: "string" } },
          { name: "stopId", in: "path", required: true, schema: { type: "string" } },
          { name: "tripActivityId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { 204: { description: "Trip activity removed" } },
      },
    },
    "/trips/{tripId}/itinerary": {
      get: {
        tags: ["Itinerary"],
        summary: "Get full nested itinerary (trip -> stops -> activities)",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Nested itinerary response" } },
      },
    },
    "/trips/{tripId}/calendar": {
      get: {
        tags: ["Itinerary"],
        summary: "Get date-grouped timeline calendar view",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Date grouped activities array" } },
      },
    },
    "/trips/{tripId}/budget": {
      get: {
        tags: ["Budget"],
        summary: "Get trip budget summary (totals, category breakdown, daily breakdown, over-budget alert)",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Budget calculations" } },
      },
      patch: {
        tags: ["Budget"],
        summary: "Update overall trip budget limit",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["budgetLimit", "budgetCurrency"],
                properties: {
                  budgetLimit: { type: "number", example: 3000 },
                  budgetCurrency: { type: "string", example: "EUR" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Budget limit updated" } },
      },
    },
    "/trips/{tripId}/expenses": {
      get: {
        tags: ["Expenses"],
        summary: "List expenses for trip",
        parameters: [
          { name: "tripId", in: "path", required: true, schema: { type: "string" } },
          { name: "category", in: "query", schema: { type: "string" } },
        ],
        responses: { 200: { description: "Expenses list" } },
      },
      post: {
        tags: ["Expenses"],
        summary: "Add expense item to trip",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["category", "amount", "currencyCode"],
                properties: {
                  category: { type: "string", enum: ["TRANSPORT", "STAY", "ACTIVITY", "MEAL", "OTHER"] },
                  description: { type: "string", example: "Hotel stay" },
                  amount: { type: "number", example: 150 },
                  currencyCode: { type: "string", example: "EUR" },
                  expenseDate: { type: "string", example: "2026-09-02" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Expense created" } },
      },
    },
    "/trips/{tripId}/expenses/{expenseId}": {
      patch: {
        tags: ["Expenses"],
        summary: "Update expense",
        parameters: [
          { name: "tripId", in: "path", required: true, schema: { type: "string" } },
          { name: "expenseId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { 200: { description: "Expense updated" } },
      },
      delete: {
        tags: ["Expenses"],
        summary: "Delete expense",
        parameters: [
          { name: "tripId", in: "path", required: true, schema: { type: "string" } },
          { name: "expenseId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { 204: { description: "Expense deleted" } },
      },
    },
    "/trips/{tripId}/share": {
      get: {
        tags: ["Sharing"],
        summary: "List share links for trip",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "List of active/expired share links" } },
      },
      post: {
        tags: ["Sharing"],
        summary: "Generate new public share link",
        parameters: [{ name: "tripId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 201: { description: "Share link created with public token and URL" } },
      },
    },
    "/trips/{tripId}/share/{shareId}": {
      delete: {
        tags: ["Sharing"],
        summary: "Revoke share link",
        parameters: [
          { name: "tripId", in: "path", required: true, schema: { type: "string" } },
          { name: "shareId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { 204: { description: "Share link revoked" } },
      },
    },
    "/public/itineraries/{shareToken}": {
      get: {
        security: [],
        tags: ["Public"],
        summary: "Read-only view of a shared itinerary (No Auth Required)",
        parameters: [{ name: "shareToken", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Read-only public itinerary payload" },
          403: { description: "Share link inactive or expired" },
          404: { description: "Share token not found" },
        },
      },
    },
    "/public/itineraries/{shareToken}/copy": {
      post: {
        tags: ["Public"],
        summary: "Copy shared trip to authenticated user's account",
        parameters: [{ name: "shareToken", in: "path", required: true, schema: { type: "string" } }],
        responses: { 201: { description: "Trip copied into user's account" } },
      },
    },
    "/saved-destinations": {
      get: {
        tags: ["Saved Destinations"],
        summary: "Get user's bookmarked cities",
        responses: { 200: { description: "Saved cities list" } },
      },
      post: {
        tags: ["Saved Destinations"],
        summary: "Bookmark a city",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["cityId"],
                properties: { cityId: { type: "string" } },
              },
            },
          },
        },
        responses: { 201: { description: "City saved" } },
      },
    },
    "/saved-destinations/{cityId}": {
      delete: {
        tags: ["Saved Destinations"],
        summary: "Remove bookmarked city",
        parameters: [{ name: "cityId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 204: { description: "City bookmark removed" } },
      },
    },
    "/admin/analytics/summary": {
      get: {
        tags: ["Admin"],
        summary: "Get platform overall stats (Admin only)",
        responses: { 200: { description: "Analytics summary" } },
      },
    },
    "/admin/analytics/cities": {
      get: {
        tags: ["Admin"],
        summary: "Get top popular cities by stop count (Admin only)",
        responses: { 200: { description: "Popular cities breakdown" } },
      },
    },
    "/admin/analytics/activities": {
      get: {
        tags: ["Admin"],
        summary: "Get top popular activities by selection count (Admin only)",
        responses: { 200: { description: "Popular activities breakdown" } },
      },
    },
    "/admin/users": {
      get: {
        tags: ["Admin"],
        summary: "List all platform users with pagination (Admin only)",
        responses: { 200: { description: "User management list" } },
      },
    },
    "/admin/users/{userId}/status": {
      patch: {
        tags: ["Admin"],
        summary: "Activate or deactivate a user account (Admin only)",
        parameters: [{ name: "userId", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["isActive"],
                properties: { isActive: { type: "boolean" } },
              },
            },
          },
        },
        responses: { 200: { description: "User status updated" } },
      },
    },
  },
};

module.exports = openApiSpec;

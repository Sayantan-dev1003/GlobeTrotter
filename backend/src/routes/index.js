// src/routes/index.js
// Central router — mounts all modules under /api/v1

const express = require("express");
const router = express.Router();

// ─── Modules ──────────────────────────────────────────────────────────────────
const authRoutes = require("../modules/auth/auth.routes");
const usersRoutes = require("../modules/users/users.routes");
const dashboardRoutes = require("../modules/dashboard/dashboard.routes");
const tripsRoutes = require("../modules/trips/trips.routes");
const stopsRoutes = require("../modules/stops/stops.routes");
const tripActivitiesRoutes = require("../modules/tripActivities/tripActivities.routes");
const itineraryRoutes = require("../modules/itinerary/itinerary.routes");
const budgetRoutes = require("../modules/budget/budget.routes");
const expensesRoutes = require("../modules/expenses/expenses.routes");
const sharingRoutes = require("../modules/sharing/sharing.routes");
const citiesRoutes = require("../modules/cities/cities.routes");
const activitiesRoutes = require("../modules/activities/activities.routes");
const publicRoutes = require("../modules/public/public.routes");
const savedDestinationsRoutes = require("../modules/savedDestinations/savedDestinations.routes");
const adminRoutes = require("../modules/admin/admin.routes");
const healthRoutes = require("../modules/health/health.routes");

// ─── Mount Routes ─────────────────────────────────────────────────────────────

// Health
router.use("/health", healthRoutes);

// Auth
router.use("/auth", authRoutes);

// Users
router.use("/users", usersRoutes);

// Dashboard
router.use("/dashboard", dashboardRoutes);

// Cities & Activities (public discovery)
router.use("/cities", citiesRoutes);
router.use("/activities", activitiesRoutes);

// Public itineraries (no auth)
router.use("/public", publicRoutes);

// Saved destinations
router.use("/saved-destinations", savedDestinationsRoutes);

// Trips — base CRUD
router.use("/trips", tripsRoutes);

// Trips — nested resources (mergeParams lets them access :tripId)
router.use("/trips/:tripId/stops", stopsRoutes);
router.use("/trips/:tripId/stops/:stopId/activities", tripActivitiesRoutes);
router.use("/trips/:tripId", itineraryRoutes);
router.use("/trips/:tripId", budgetRoutes);
router.use("/trips/:tripId", expensesRoutes);
router.use("/trips/:tripId", sharingRoutes);

// Admin (optional)
router.use("/admin", adminRoutes);

module.exports = router;

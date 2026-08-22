// src/server.js
// HTTP server entry point

const app = require("./app");
const env = require("./config/env");
const prisma = require("./config/prisma");

const PORT = env.PORT;

const server = app.listen(PORT, () => {
  console.log(`\n🌍 GlobeTrotter API`);
  console.log(`   Environment : ${env.NODE_ENV}`);
  console.log(`   Server URL  : http://localhost:${PORT}`);
  console.log(`   API Base    : http://localhost:${PORT}/api/v1`);
  console.log(`   Swagger UI  : http://localhost:${PORT}/api-docs`);
  console.log(`   Health      : http://localhost:${PORT}/api/v1/health\n`);
});

// ─── Graceful Shutdown ────────────────────────────────────────────────────────
const shutdown = async (signal) => {
  console.log(`\n${signal} received — shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    console.log("💤 Server closed. DB disconnected.");
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// ─── Unhandled Rejections ─────────────────────────────────────────────────────
process.on("unhandledRejection", (err) => {
  console.error("💥 Unhandled Promise Rejection:", err);
  shutdown("UNHANDLED_REJECTION");
});

module.exports = server;

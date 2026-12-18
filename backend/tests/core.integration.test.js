const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../src/app");
const prisma = require("../src/config/prisma");

let server;
let baseUrl;
const createdIds = { users: [], trips: [], cities: [], activities: [] };

async function api(path, { token, method = "GET", body } = {}) {
  const headers = {};
  if (token) headers.cookie = token;
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(baseUrl + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  return { response, data, cookie: response.headers.get("set-cookie")?.split(";")[0] };
}

async function signup(email) {
  const result = await api("/api/v1/auth/signup", {
    method: "POST",
    body: { first_name: "Test", last_name: "Traveler", email, password: "test-pass-123" },
  });
  assert.equal(result.response.status, 201, JSON.stringify(result.data));
  const userId = result.data.data.user.id;
  createdIds.users.push(userId);
  assert.ok(result.cookie, "signup must issue the HTTP-only auth cookie");
  return { token: result.cookie, userId };
}

async function createTrip(token, name = "Regression Trip") {
  const result = await api("/api/v1/trips", {
    token,
    method: "POST",
    body: {
      name,
      startDate: "2026-06-01",
      endDate: "2026-06-04",
      budgetLimit: 500,
      budgetCurrency: "EUR",
    },
  });
  assert.equal(result.response.status, 201, JSON.stringify(result.data));
  createdIds.trips.push(result.data.data.id);
  return result.data.data;
}

async function createStop(token, tripId, cityId, order = 1) {
  const result = await api(`/api/v1/trips/${tripId}/stops`, {
    token,
    method: "POST",
    body: { cityId, startDate: "2026-06-01", endDate: "2026-06-04", order },
  });
  assert.equal(result.response.status, 201, JSON.stringify(result.data));
  return result.data.data;
}

async function addActivity(token, tripId, stopId, payload) {
  return api(`/api/v1/trips/${tripId}/stops/${stopId}/activities`, {
    token,
    method: "POST",
    body: payload,
  });
}

test("GlobeTrotter core API regression suite", async (t) => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  await prisma.$connect();
  const city = await prisma.city.create({
    data: { name: "Test City", country_name: "Test Country", country_code: "TC" },
  });
  createdIds.cities.push(city.id);

  const owner = await signup("owner-regression@example.test");
  const outsider = await signup("outsider-regression@example.test");

  await t.test("authentication and request validation", async () => {
    const anonymous = await api("/api/v1/trips");
    assert.equal(anonymous.response.status, 401);

    const impossibleDate = await api("/api/v1/trips", {
      token: owner.token,
      method: "POST",
      body: { name: "Invalid date", startDate: "2026-02-30", endDate: "2026-03-03" },
    });
    assert.equal(impossibleDate.response.status, 400);
  });

  const trip = await createTrip(owner.token);
  const stop = await createStop(owner.token, trip.id, city.id);

  await t.test("trip ownership and clone authorization", async () => {
    const foreignRead = await api(`/api/v1/trips/${trip.id}`, { token: outsider.token });
    assert.equal(foreignRead.response.status, 403);

    const foreignClone = await api(`/api/v1/trips/${trip.id}/clone`, {
      token: outsider.token,
      method: "POST",
      body: { newStartDate: "2027-01-01" },
    });
    assert.equal(foreignClone.response.status, 403);

    const ownedClone = await api(`/api/v1/trips/${trip.id}/clone`, {
      token: owner.token,
      method: "POST",
      body: { newStartDate: "2027-01-01" },
    });
    assert.equal(ownedClone.response.status, 201, JSON.stringify(ownedClone.data));
    createdIds.trips.push(ownedClone.data.data.id);
    const clone = await prisma.trip.findUnique({ where: { id: ownedClone.data.data.id } });
    assert.equal(clone.start_date.toISOString().slice(0, 10), "2027-01-01");
  });

  await t.test("activity validation, order uniqueness, and overlap prevention", async () => {
    const badTime = await addActivity(owner.token, trip.id, stop.id, {
      name: "Bad interval", category: "ACTIVITY", activityDate: "2026-06-01",
      startTime: "13:00", endTime: "12:00", order: 1,
    });
    assert.equal(badTime.response.status, 400);

    const first = await addActivity(owner.token, trip.id, stop.id, {
      name: "Morning walk", category: "ACTIVITY", activityDate: "2026-06-01",
      startTime: "09:00", endTime: "10:00", order: 1,
      estimatedCost: 25, currencyCode: "EUR",
    });
    assert.equal(first.response.status, 201, JSON.stringify(first.data));
    createdIds.activities.push(first.data.data.id);

    const overlap = await addActivity(owner.token, trip.id, stop.id, {
      name: "Overlapping tour", category: "ACTIVITY", activityDate: "2026-06-01",
      startTime: "09:30", endTime: "10:30", order: 2,
      estimatedCost: 3000, currencyCode: "JPY",
    });
    assert.equal(overlap.response.status, 409);

    const second = await addActivity(owner.token, trip.id, stop.id, {
      name: "Museum visit", category: "ACTIVITY", activityDate: "2026-06-01",
      startTime: "10:00", endTime: "11:00", order: 2,
      estimatedCost: 3000, currencyCode: "JPY",
    });
    assert.equal(second.response.status, 201, JSON.stringify(second.data));
    createdIds.activities.push(second.data.data.id);

    const duplicateOrder = await addActivity(owner.token, trip.id, stop.id, {
      name: "Duplicate order", category: "ACTIVITY", activityDate: "2026-06-01",
      startTime: "12:00", endTime: "13:00", order: 2,
    });
    assert.equal(duplicateOrder.response.status, 409);

    const updateConflict = await api(
      `/api/v1/trips/${trip.id}/stops/${stop.id}/activities/${second.data.data.id}`,
      { token: owner.token, method: "PATCH", body: { startTime: "09:30", endTime: "10:30" } },
    );
    assert.equal(updateConflict.response.status, 409);

    const partialUpdate = await api(
      `/api/v1/trips/${trip.id}/stops/${stop.id}/activities/${first.data.data.id}`,
      { token: owner.token, method: "PATCH", body: { category: "MEAL" } },
    );
    assert.equal(partialUpdate.response.status, 200, JSON.stringify(partialUpdate.data));
  });

  await t.test("expense validation and currency-aware budget totals", async () => {
    const expense = await api(`/api/v1/trips/${trip.id}/expenses`, {
      token: owner.token,
      method: "POST",
      body: {
        stopId: stop.id,
        expenseDate: "2026-06-01",
        category: "MEAL",
        description: "Dinner",
        amount: 12,
        currencyCode: "EUR",
      },
    });
    assert.equal(expense.response.status, 201, JSON.stringify(expense.data));

    const foreignCurrencyExpense = await api(`/api/v1/trips/${trip.id}/expenses`, {
      token: owner.token,
      method: "POST",
      body: {
        stopId: stop.id,
        expenseDate: "2026-06-02",
        category: "TRANSPORT",
        description: "Train",
        amount: 5000,
        currencyCode: "JPY",
      },
    });
    assert.equal(foreignCurrencyExpense.response.status, 201, JSON.stringify(foreignCurrencyExpense.data));

    const budget = await api(`/api/v1/trips/${trip.id}/budget`, { token: owner.token });
    assert.equal(budget.response.status, 200, JSON.stringify(budget.data));
    assert.equal(budget.data.data.currencyCode, "EUR");
    assert.equal(budget.data.data.totalEstimatedCost, 37);
    assert.equal(budget.data.data.hasUnconvertedAmounts, true);

    const byCurrency = Object.fromEntries(
      budget.data.data.currencyBreakdown.map((item) => [item.currencyCode, item.totalEstimatedCost])
    );
    assert.equal(byCurrency.EUR, 37);
    assert.equal(byCurrency.JPY, 8000);
  });

  await t.test("share expiry, revocation, deletion, and fresh tokens", async () => {
    const expired = await api(`/api/v1/trips/${trip.id}/share`, {
      token: owner.token,
      method: "POST",
      body: { expiresAt: "2020-01-01T00:00:00.000Z" },
    });
    assert.equal(expired.response.status, 400);

    const share = await api(`/api/v1/trips/${trip.id}/share`, {
      token: owner.token,
      method: "POST",
      body: { expiresAt: "2035-01-01T00:00:00.000Z" },
    });
    assert.equal(share.response.status, 201, JSON.stringify(share.data));
    const shareId = share.data.data.shareId;
    const shareToken = share.data.data.shareToken;

    const publicView = await api(`/api/v1/public/itineraries/${shareToken}`);
    assert.equal(publicView.response.status, 200);

    const copy = await api(`/api/v1/public/itineraries/${shareToken}/copy`, {
      token: outsider.token,
      method: "POST",
      body: {},
    });
    assert.equal(copy.response.status, 201, JSON.stringify(copy.data));
    createdIds.trips.push(copy.data.data.tripId);

    const copiedData = await prisma.trip.findUnique({
      where: { id: copy.data.data.tripId },
      include: {
        stops: { include: { trip_activities: true } },
        expenses: true,
      },
    });
    assert.equal(copiedData.stops.length, 1);
    assert.equal(copiedData.stops[0].trip_activities.length, 2);
    assert.equal(copiedData.expenses.length, 2);

    const publicTripId = trip.id;
    await api(`/api/v1/trips/${publicTripId}`, { token: owner.token });
    const revoked = await api(`/api/v1/trips/${trip.id}/share/${shareId}`, {
      token: owner.token,
      method: "DELETE",
    });
    assert.equal(revoked.response.status, 204);
    const revokedView = await api(`/api/v1/public/itineraries/${shareToken}`);
    assert.equal(revokedView.response.status, 403);

    const freshShare = await api(`/api/v1/trips/${trip.id}/share`, {
      token: owner.token,
      method: "POST",
      body: {},
    });
    assert.equal(freshShare.response.status, 201);
    assert.notEqual(freshShare.data.data.shareToken, shareToken);

    const deleted = await api(`/api/v1/trips/${trip.id}`, {
      token: owner.token,
      method: "DELETE",
    });
    assert.equal(deleted.response.status, 204);
    const deletedPublic = await api(`/api/v1/public/itineraries/${freshShare.data.data.shareToken}`);
    assert.equal(deletedPublic.response.status, 404);
  });
});

after(async () => {
  try {
    if (createdIds.trips.length) {
      const tripFilter = { in: createdIds.trips };
      await prisma.tripActivity.deleteMany({ where: { stop: { trip_id: tripFilter } } });
      await prisma.expense.deleteMany({ where: { trip_id: tripFilter } });
      await prisma.tripShare.deleteMany({ where: { trip_id: tripFilter } });
      await prisma.tripStop.deleteMany({ where: { trip_id: tripFilter } });
      await prisma.trip.deleteMany({ where: { id: tripFilter } });
    }
    if (createdIds.users.length) {
      const userFilter = { in: createdIds.users };
      await prisma.savedDestination.deleteMany({ where: { user_id: userFilter } });
      await prisma.userPreference.deleteMany({ where: { user_id: userFilter } });
    }
    if (createdIds.cities.length) {
      await prisma.activity.deleteMany({ where: { city_id: { in: createdIds.cities } } });
      await prisma.city.deleteMany({ where: { id: { in: createdIds.cities } } });
    }
    if (createdIds.users.length) await prisma.user.deleteMany({ where: { id: { in: createdIds.users } } });
  } finally {
    await prisma.$disconnect();
    if (server) await new Promise((resolve) => server.close(resolve));
  }
});

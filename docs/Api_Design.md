# GlobeTrotter — API Design

## 1. Document Purpose

This document defines the REST API contract for the GlobeTrotter application.

Selected stack:

```text
Frontend  → React
Backend   → Node.js
Database  → PostgreSQL on Neon
API Style → REST
Version   → /api/v1
```

The API is designed around the functionality required by the hackathon brief:

- Authentication.
- Dashboard/home.
- Trip creation and management.
- Multi-city itinerary planning.
- City discovery.
- Activity discovery.
- Budget/cost breakdown.
- Calendar/timeline.
- Public itinerary sharing.
- Copy Trip.
- User profile/settings.
- Optional admin/analytics.

The source brief explicitly requires creation of multi-city itineraries, assignment of dates and activities, search/discovery, cost breakdowns, visual calendars, public sharing, and relational persistence.

---

# 2. API Design Principles

The API should follow these principles:

1. Use REST-style resources.
2. Use `/api/v1` for versioning.
3. Use JSON request/response bodies.
4. Keep controllers thin.
5. Keep business logic in services.
6. Keep database access in repositories/data-access functions.
7. Authenticate protected endpoints.
8. Enforce resource ownership on the backend.
9. Validate all client input on the backend.
10. Return consistent response structures.
11. Use HTTP status codes consistently.
12. Never expose database credentials or internal SQL details.
13. Keep public-share endpoints separate from authenticated trip-editing endpoints.

---

# 3. Base URL

Development:

```text
http://localhost:<PORT>/api/v1
```

Production:

```text
https://<backend-domain>/api/v1
```

All endpoints described below are relative to:

```text
/api/v1
```

---

# 4. HTTP Method Conventions

| Method | Meaning | Typical Usage |
|---|---|---|
| `GET` | Read | Get trips, cities, activities |
| `POST` | Create / action | Create trip, login, add stop |
| `PATCH` | Partial update | Edit trip/profile/activity |
| `PUT` | Full replacement | Optional when full resource replacement is useful |
| `DELETE` | Delete | Delete trip, remove activity |

For this project, `PATCH` should generally be preferred for partial updates.

---

# 5. Authentication Model

The exact authentication mechanism is not specified by the hackathon brief, so the implementation may use either application-managed authentication or a suitable authentication provider.

The API contract should treat the client as carrying an authentication credential for protected requests.

Recommended header:

```http
Authorization: Bearer <access_token>
```

Example:

```http
GET /api/v1/trips
Authorization: Bearer eyJ...
```

Public itinerary endpoints do not require normal user authentication.

---

# 6. API Response Standard

## 6.1 Success

Recommended structure:

```json
{
  "success": true,
  "data": {}
}
```

For collections:

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 42
  }
}
```

`meta` is optional and should be used where pagination or summary information is needed.

---

# 7. Error Response Standard

Recommended structure:

```json
{
  "success": false,
  "error": {
    "code": "TRIP_NOT_FOUND",
    "message": "Trip not found"
  }
}
```

For validation errors:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "endDate",
        "message": "End date must be after start date"
      }
    ]
  }
}
```

Never expose:

```text
SQL queries
database credentials
stack traces
internal filesystem paths
```

in normal API responses.

---

# 8. HTTP Status Code Standard

| Status | Meaning |
|---|---|
| `200` | Successful read/update/action |
| `201` | Resource created |
| `204` | Successful deletion with no body |
| `400` | Invalid request |
| `401` | Authentication required/invalid |
| `403` | Authenticated but not authorized |
| `404` | Resource not found |
| `409` | Resource/state conflict |
| `422` | Valid structure but business validation failed |
| `429` | Too many requests |
| `500` | Unexpected server error |

---

# 9. API Resource Map

```text
/api/v1
│
├── /auth
│
├── /users
│
├── /trips
│   ├── /:tripId
│   ├── /:tripId/stops
│   ├── /:tripId/itinerary
│   ├── /:tripId/budget
│   └── /:tripId/share
│
├── /cities
│
├── /activities
│
├── /public/itineraries
│
├── /saved-destinations
│
├── /admin
│
└── /health
```

---

# 10. Module 1 — Authentication APIs

The brief requires:

- Login.
- Signup.
- Forgot Password.
- Email/password.
- Basic validation.

---

## 10.1 Signup

```http
POST /api/v1/auth/signup
```

### Request

```json
{
  "first_name": "Alex",
  "last_name": "Johnson",
  "email": "alex@example.com",
  "password": "StrongPassword123!",
  "phone_number": "1234567890",
  "city": "New York",
  "country": "USA",
  "photo": "https://example.com/photo.jpg"
}
```

### Response — `201`

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "first_name": "Alex",
      "last_name": "Johnson",
      "email": "alex@example.com",
      "phone_number": "1234567890",
      "city": "New York",
      "country": "USA",
      "photo": "https://example.com/photo.jpg"
    },
    "accessToken": "<token>"
  }
}
```

### Errors

```text
400 VALIDATION_ERROR
409 EMAIL_ALREADY_EXISTS
```

---

# 11. Login

```http
POST /api/v1/auth/login
```

### Request

```json
{
  "email": "alex@example.com",
  "password": "StrongPassword123!"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "Alex Johnson",
      "email": "alex@example.com"
    },
    "accessToken": "<token>"
  }
}
```

### Errors

```text
400 VALIDATION_ERROR
401 INVALID_CREDENTIALS
```

---

# 12. Forgot Password

```http
POST /api/v1/auth/forgot-password
```

### Request

```json
{
  "email": "alex@example.com"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "message": "If the account exists, password recovery instructions have been sent."
  }
}
```

The response should avoid confirming whether an email exists to reduce account-enumeration risk.

---

# 13. Reset Password

```http
POST /api/v1/auth/reset-password
```

### Request

```json
{
  "token": "<reset-token>",
  "newPassword": "NewStrongPassword123!"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "message": "Password updated successfully"
  }
}
```

---

# 14. Current User

```http
GET /api/v1/users/me
```

### Authentication

Required.

### Response

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Alex Johnson",
    "email": "alex@example.com",
    "profilePhotoUrl": "https://...",
    "role": "USER"
  }
}
```

---

# 15. Module 2 — Dashboard API

The dashboard requires recent trips, quick trip creation, recommended destinations, and budget highlights.

For the dashboard, a combined endpoint is recommended rather than making the frontend assemble the dashboard from many independent requests.

```http
GET /api/v1/dashboard
```

### Response

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "Alex Johnson"
    },
    "recentTrips": [],
    "upcomingTrips": [],
    "recommendedCities": [],
    "budgetHighlights": []
  }
}
```

### Why a combined endpoint?

It gives the frontend a screen-oriented payload:

```text
One dashboard request
      ↓
Dashboard data
```

rather than:

```text
5–8 independent dashboard requests
```

This is an implementation recommendation, not a source requirement.

---

# 16. Module 3 — Trip APIs

The trip module covers Create Trip and My Trips. The brief requires creating trips with name/dates/description/cover photo and listing, viewing, editing, and deleting trips.

---

## 16.1 Create Trip

```http
POST /api/v1/trips
```

### Request

```json
{
  "name": "Europe Explorer",
  "description": "Summer trip across Europe",
  "startDate": "2026-08-12",
  "endDate": "2026-08-18",
  "coverPhotoUrl": "https://..."
}
```

### Response — `201`

```json
{
  "success": true,
  "data": {
    "id": "trip-uuid",
    "name": "Europe Explorer",
    "description": "Summer trip across Europe",
    "startDate": "2026-08-12",
    "endDate": "2026-08-18",
    "coverPhotoUrl": "https://...",
    "ownerId": "user-uuid"
  }
}
```

### Validation

```text
name required
startDate required
endDate required
startDate <= endDate
```

---

# 17. List My Trips

```http
GET /api/v1/trips
```

### Query Parameters

```text
status
search
sort
page
limit
```

Example:

```http
GET /api/v1/trips?status=upcoming&page=1&limit=12
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "trip-uuid",
      "name": "Europe Explorer",
      "startDate": "2026-08-12",
      "endDate": "2026-08-18",
      "stopCount": 3,
      "coverPhotoUrl": "https://..."
    }
  ],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 1
  }
}
```

---

# 18. Get Trip

```http
GET /api/v1/trips/:tripId
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "trip-uuid",
    "name": "Europe Explorer",
    "description": "Summer trip across Europe",
    "startDate": "2026-08-12",
    "endDate": "2026-08-18",
    "coverPhotoUrl": "https://...",
    "stopCount": 3,
    "ownerId": "user-uuid"
  }
}
```

---

# 19. Update Trip

```http
PATCH /api/v1/trips/:tripId
```

### Request

```json
{
  "name": "Europe Summer Explorer",
  "description": "Updated trip description",
  "endDate": "2026-08-20"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "trip-uuid",
    "name": "Europe Summer Explorer",
    "description": "Updated trip description",
    "startDate": "2026-08-12",
    "endDate": "2026-08-20"
  }
}
```

---

# 20. Delete Trip

```http
DELETE /api/v1/trips/:tripId
```

### Response

```http
204 No Content
```

Recommended implementation:

- Soft delete is possible.
- Or logically delete dependent trip data through transaction/cascade behavior.

The exact deletion policy is not specified by the source brief.

---

# 21. Module 4 — City APIs

The City Search requirements include:

- Search.
- Country.
- Region.
- Cost index.
- Popularity.
- Add to Trip.

fileciteturn0file0L83-L88

---

# 22. Search Cities

```http
GET /api/v1/cities/search
```

### Query Parameters

```text
q
country
region
minCostIndex
maxCostIndex
sort
page
limit
```

Example:

```http
GET /api/v1/cities/search?q=par&country=France&limit=10
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "city-uuid",
      "name": "Paris",
      "countryName": "France",
      "countryCode": "FR",
      "regionName": "Ile-de-France",
      "costIndex": 78.4,
      "popularityScore": 94.2,
      "imageUrl": "https://...",
      "description": "..."
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1
  }
}
```

---

# 23. Get City

```http
GET /api/v1/cities/:cityId
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "city-uuid",
    "name": "Paris",
    "countryName": "France",
    "countryCode": "FR",
    "regionName": "Ile-de-France",
    "costIndex": 78.4,
    "popularityScore": 94.2,
    "description": "...",
    "imageUrl": "https://..."
  }
}
```

---

# 24. Module 5 — Activity APIs

The Activity Search screen requires filters for:

- Type.
- Cost.
- Duration.

It also requires add/remove and quick descriptive/image information.

---

# 25. Search Activities

```http
GET /api/v1/activities/search
```

### Query Parameters

```text
q
cityId
type
minCost
maxCost
minDuration
maxDuration
sort
page
limit
```

Example:

```http
GET /api/v1/activities/search?cityId=city-uuid&type=museum&maxCost=50
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "activity-uuid",
      "cityId": "city-uuid",
      "name": "Louvre Museum",
      "type": "MUSEUM",
      "description": "...",
      "imageUrl": "https://...",
      "estimatedCost": 25,
      "currencyCode": "EUR",
      "durationMinutes": 180,
      "popularityScore": 92.4
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1
  }
}
```

---

# 26. Get Activity

```http
GET /api/v1/activities/:activityId
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "activity-uuid",
    "cityId": "city-uuid",
    "name": "Louvre Museum",
    "type": "MUSEUM",
    "description": "...",
    "imageUrl": "https://...",
    "estimatedCost": 25,
    "currencyCode": "EUR",
    "durationMinutes": 180
  }
}
```

---

# 27. Module 6 — Itinerary / Stop APIs

The itinerary builder must support:

- Add stop.
- Select city.
- Assign travel dates.
- Add activities.
- Reorder cities.

fileciteturn0file0L68-L75

---

# 28. Get Complete Itinerary

```http
GET /api/v1/trips/:tripId/itinerary
```

### Response

```json
{
  "success": true,
  "data": {
    "trip": {
      "id": "trip-uuid",
      "name": "Europe Explorer",
      "startDate": "2026-08-12",
      "endDate": "2026-08-18"
    },
    "stops": [
      {
        "id": "stop-1",
        "order": 1,
        "city": {
          "id": "city-1",
          "name": "Paris",
          "countryName": "France"
        },
        "startDate": "2026-08-12",
        "endDate": "2026-08-14",
        "activities": [
          {
            "id": "trip-activity-1",
            "activityId": "activity-1",
            "name": "Louvre Museum",
            "date": "2026-08-12",
            "startTime": "10:00:00",
            "endTime": "13:00:00",
            "order": 1,
            "estimatedCost": 25,
            "currencyCode": "EUR"
          }
        ]
      }
    ]
  }
}
```

This is one of the most important APIs in the application because multiple screens can consume the same itinerary representation:

```text
Itinerary Builder
Itinerary View
Calendar
Timeline
Public Share
```

---

# 29. Add Stop

```http
POST /api/v1/trips/:tripId/stops
```

### Request

```json
{
  "cityId": "city-uuid",
  "startDate": "2026-08-12",
  "endDate": "2026-08-14",
  "order": 1,
  "notes": "Main Paris stay"
}
```

### Response — `201`

```json
{
  "success": true,
  "data": {
    "id": "stop-uuid",
    "tripId": "trip-uuid",
    "cityId": "city-uuid",
    "order": 1,
    "startDate": "2026-08-12",
    "endDate": "2026-08-14"
  }
}
```

### Business validation

```text
Trip exists
User owns trip
City exists
Start <= End
Stop dates inside trip dates
Order valid
```

---

# 30. Get Stop

```http
GET /api/v1/trips/:tripId/stops/:stopId
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "stop-uuid",
    "tripId": "trip-uuid",
    "city": {
      "id": "city-uuid",
      "name": "Paris"
    },
    "startDate": "2026-08-12",
    "endDate": "2026-08-14",
    "order": 1,
    "activities": []
  }
}
```

---

# 31. Update Stop

```http
PATCH /api/v1/trips/:tripId/stops/:stopId
```

### Request

```json
{
  "startDate": "2026-08-13",
  "endDate": "2026-08-15",
  "notes": "Updated plan"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "stop-uuid",
    "startDate": "2026-08-13",
    "endDate": "2026-08-15",
    "notes": "Updated plan"
  }
}
```

---

# 32. Delete Stop

```http
DELETE /api/v1/trips/:tripId/stops/:stopId
```

### Response

```http
204 No Content
```

Recommended behavior:

```text
Delete Stop
 ↓
Delete/handle its trip activities
 ↓
Recalculate stop ordering
```

This should happen transactionally.

---

# 33. Reorder Stops

```http
PATCH /api/v1/trips/:tripId/stops/reorder
```

### Request

```json
{
  "stops": [
    {
      "stopId": "stop-paris",
      "order": 1
    },
    {
      "stopId": "stop-berlin",
      "order": 2
    },
    {
      "stopId": "stop-rome",
      "order": 3
    }
  ]
}
```

### Response

```json
{
  "success": true,
  "data": {
    "tripId": "trip-uuid",
    "stops": [
      {
        "stopId": "stop-paris",
        "order": 1
      },
      {
        "stopId": "stop-berlin",
        "order": 2
      },
      {
        "stopId": "stop-rome",
        "order": 3
      }
    ]
  }
}
```

---

# 34. Module 7 — Trip Activity APIs

The trip activity API represents an activity being scheduled inside a user's itinerary.

---

# 35. Add Activity to Stop

```http
POST /api/v1/trips/:tripId/stops/:stopId/activities
```

### Request

```json
{
  "activityId": "activity-uuid",
  "activityDate": "2026-08-12",
  "startTime": "10:00:00",
  "endTime": "13:00:00",
  "order": 1,
  "estimatedCost": 25,
  "currencyCode": "EUR",
  "notes": "Book tickets early"
}
```

### Response — `201`

```json
{
  "success": true,
  "data": {
    "id": "trip-activity-uuid",
    "stopId": "stop-uuid",
    "activityId": "activity-uuid",
    "activityDate": "2026-08-12",
    "startTime": "10:00:00",
    "endTime": "13:00:00",
    "order": 1,
    "estimatedCost": 25,
    "currencyCode": "EUR"
  }
}
```

---

# 36. Update Trip Activity

```http
PATCH /api/v1/trips/:tripId/stops/:stopId/activities/:tripActivityId
```

### Request

```json
{
  "activityDate": "2026-08-13",
  "startTime": "11:00:00",
  "endTime": "14:00:00",
  "estimatedCost": 30
}
```

### Business validation

```text
Trip belongs to authenticated user
Activity assignment belongs to stop
Activity date lies within stop date range
Start time < end time
```

---

# 37. Remove Trip Activity

```http
DELETE /api/v1/trips/:tripId/stops/:stopId/activities/:tripActivityId
```

### Response

```http
204 No Content
```

---

# 38. Reorder Activities

```http
PATCH /api/v1/trips/:tripId/stops/:stopId/activities/reorder
```

### Request

```json
{
  "activities": [
    {
      "tripActivityId": "activity-a",
      "order": 1
    },
    {
      "tripActivityId": "activity-b",
      "order": 2
    }
  ]
}
```

### Response

```json
{
  "success": true,
  "data": {
    "stopId": "stop-uuid",
    "activities": [
      {
        "tripActivityId": "activity-a",
        "order": 1
      },
      {
        "tripActivityId": "activity-b",
        "order": 2
      }
    ]
  }
}
```

This supports the brief's drag-to-reorder requirement for calendar/timeline views. 

---

# 39. Module 8 — Budget APIs

The budget API supports:

- Total estimated cost.
- Transport.
- Stay.
- Activities.
- Meals.
- Average cost per day.
- Over-budget days.
- Data for charts.

fileciteturn0file0L101-L106

---

# 40. Get Trip Budget

```http
GET /api/v1/trips/:tripId/budget
```

### Response

```json
{
  "success": true,
  "data": {
    "tripId": "trip-uuid",
    "currencyCode": "EUR",
    "totalEstimatedCost": 1250,
    "averageCostPerDay": 178.57,
    "categoryBreakdown": {
      "transport": 300,
      "stay": 500,
      "activities": 250,
      "meals": 200
    },
    "dailyBreakdown": [
      {
        "date": "2026-08-12",
        "estimatedCost": 180,
        "budgetLimit": 175,
        "overBudget": true
      },
      {
        "date": "2026-08-13",
        "estimatedCost": 150,
        "budgetLimit": 175,
        "overBudget": false
      }
    ]
  }
}
```

---

# 41. Create Expense

```http
POST /api/v1/trips/:tripId/expenses
```

### Request

```json
{
  "stopId": "stop-uuid",
  "expenseDate": "2026-08-12",
  "category": "MEAL",
  "description": "Lunch",
  "amount": 30,
  "currencyCode": "EUR",
  "source": "MANUAL"
}
```

### Response — `201`

```json
{
  "success": true,
  "data": {
    "id": "expense-uuid",
    "tripId": "trip-uuid",
    "stopId": "stop-uuid",
    "expenseDate": "2026-08-12",
    "category": "MEAL",
    "amount": 30,
    "currencyCode": "EUR"
  }
}
```

---

# 42. List Expenses

```http
GET /api/v1/trips/:tripId/expenses
```

### Query Parameters

```text
category
startDate
endDate
page
limit
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "expense-uuid",
      "category": "MEAL",
      "description": "Lunch",
      "amount": 30,
      "currencyCode": "EUR",
      "expenseDate": "2026-08-12"
    }
  ]
}
```

---

# 43. Update Expense

```http
PATCH /api/v1/trips/:tripId/expenses/:expenseId
```

### Request

```json
{
  "amount": 35,
  "description": "Lunch + coffee"
}
```

---

# 44. Delete Expense

```http
DELETE /api/v1/trips/:tripId/expenses/:expenseId
```

### Response

```http
204 No Content
```

---

# 45. Update Trip Budget Limit

If the application supports a user-defined overall budget:

```http
PATCH /api/v1/trips/:tripId/budget
```

### Request

```json
{
  "budgetLimit": 1500,
  "currencyCode": "EUR"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "tripId": "trip-uuid",
    "budgetLimit": 1500,
    "currencyCode": "EUR"
  }
}
```

The hackathon brief requires budget visibility and over-budget alerts, but does not prescribe whether the budget must be manually entered or derived. This endpoint is therefore an implementation option.

---

# 46. Module 9 — Calendar / Timeline APIs

The calendar can use the same itinerary endpoint.

Primary endpoint:

```http
GET /api/v1/trips/:tripId/itinerary
```

Optionally, a specialized endpoint can return date-grouped data:

```http
GET /api/v1/trips/:tripId/calendar
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "date": "2026-08-12",
      "city": {
        "id": "city-uuid",
        "name": "Paris"
      },
      "activities": [
        {
          "id": "trip-activity-uuid",
          "name": "Louvre Museum",
          "startTime": "10:00:00",
          "endTime": "13:00:00",
          "estimatedCost": 25,
          "order": 1
        }
      ]
    }
  ]
}
```

A dedicated calendar endpoint is optional because the same data can be transformed client-side from the itinerary response.

---

# 47. Module 10 — Sharing APIs

The brief requires:

- Public URL.
- Read-only itinerary.
- Summary.
- Copy Trip.
- Social sharing.



---

# 48. Create Share Link

```http
POST /api/v1/trips/:tripId/share
```

### Request

No body required in the simplest implementation.

Optional:

```json
{
  "expiresAt": "2026-09-30T23:59:59Z"
}
```

### Response — `201`

```json
{
  "success": true,
  "data": {
    "shareId": "share-uuid",
    "shareToken": "public-token",
    "publicUrl": "https://app.example.com/share/public-token",
    "isActive": true,
    "expiresAt": null
  }
}
```

---

# 49. Get Trip Share Links

```http
GET /api/v1/trips/:tripId/share
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "share-uuid",
      "shareToken": "public-token",
      "publicUrl": "https://app.example.com/share/public-token",
      "isActive": true,
      "createdAt": "2026-08-22T08:00:00Z",
      "expiresAt": null
    }
  ]
}
```

---

# 50. Revoke Share Link

```http
DELETE /api/v1/trips/:tripId/share/:shareId
```

### Response

```http
204 No Content
```

This changes public accessibility without deleting the underlying trip.

---

# 51. Public Itinerary

```http
GET /api/v1/public/itineraries/:shareToken
```

### Authentication

Not required.

### Response

```json
{
  "success": true,
  "data": {
    "trip": {
      "name": "Europe Explorer",
      "description": "Summer adventure",
      "startDate": "2026-08-12",
      "endDate": "2026-08-18",
      "coverPhotoUrl": "https://..."
    },
    "stops": [
      {
        "city": {
          "name": "Paris",
          "countryName": "France"
        },
        "startDate": "2026-08-12",
        "endDate": "2026-08-14",
        "activities": []
      }
    ],
    "actions": {
      "canCopy": true
    }
  }
}
```

Important:

The public response must not expose private user fields such as:

```text
email
password
preferences
private account metadata
```

---

# 52. Copy Shared Trip

```http
POST /api/v1/public/itineraries/:shareToken/copy
```

### Authentication

Required.

A user must be authenticated to create the new personal trip.

### Request

Optional body:

```json
{
  "name": "My Europe Explorer"
}
```

### Response — `201`

```json
{
  "success": true,
  "data": {
    "tripId": "new-trip-uuid",
    "name": "My Europe Explorer"
  }
}
```

The recommended implementation creates a new trip owned by the current user rather than granting access to the original owner's trip.

The source requires a “Copy Trip” action but does not define the persistence behavior, so this is an architectural interpretation. 

---

# 53. Module 11 — User Profile / Settings APIs

The source requires editable:

- Name.
- Profile photo.
- Email.
- Language preference.
- Saved destinations.
- Account deletion.



---

# 54. Update Profile

```http
PATCH /api/v1/users/me
```

### Request

```json
{
  "name": "Alex Johnson",
  "email": "alex.johnson@example.com",
  "profilePhotoUrl": "https://..."
}
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "user-uuid",
    "name": "Alex Johnson",
    "email": "alex.johnson@example.com",
    "profilePhotoUrl": "https://..."
  }
}
```

---

# 55. Update Preferences

```http
PATCH /api/v1/users/me/preferences
```

### Request

```json
{
  "languageCode": "en"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "languageCode": "en"
  }
}
```

---

# 56. Saved Destinations

## Add

```http
POST /api/v1/saved-destinations
```

### Request

```json
{
  "cityId": "city-uuid"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "cityId": "city-uuid",
    "saved": true
  }
}
```

## List

```http
GET /api/v1/saved-destinations
```

## Remove

```http
DELETE /api/v1/saved-destinations/:cityId
```

### Response

```http
204 No Content
```

---

# 57. Delete Account

```http
DELETE /api/v1/users/me
```

### Response

```http
204 No Content
```

The implementation must apply the application's chosen account-deletion policy to related trips/shares/preferences.

The brief requires account deletion but does not define data-retention semantics. 

---

# 58. Module 12 — Admin APIs

The Admin / Analytics Dashboard is optional in the source brief. 

All `/admin` endpoints must be protected by:

```text
Authentication
+
Admin role authorization
```

---

# 59. Admin Analytics Summary

```http
GET /api/v1/admin/analytics/summary
```

### Response

```json
{
  "success": true,
  "data": {
    "totalUsers": 1200,
    "totalTrips": 4320,
    "tripsCreatedThisMonth": 420,
    "activeUsers": 780
  }
}
```

---

# 60. Popular Cities

```http
GET /api/v1/admin/analytics/cities
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "cityId": "city-uuid",
      "name": "Paris",
      "tripCount": 240
    }
  ]
}
```

---

# 61. Popular Activities

```http
GET /api/v1/admin/analytics/activities
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "activityId": "activity-uuid",
      "name": "Louvre Museum",
      "selectionCount": 180
    }
  ]
}
```

---

# 62. Admin User Management

Optional:

```http
GET /api/v1/admin/users
```

```http
PATCH /api/v1/admin/users/:userId/status
```

### Example

```json
{
  "isActive": false
}
```

These endpoints should only exist if the optional admin/user-management feature is actually implemented.

---

# 63. Health API

Recommended operational endpoint:

```http
GET /api/v1/health
```

### Response

```json
{
  "success": true,
  "data": {
    "status": "ok"
  }
}
```

Optional extended response:

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "database": "ok"
  }
}
```

The health endpoint is a backend engineering recommendation, not a requirement from the source brief.

---

# 64. Search Pagination

For city/activity/trip search endpoints, use:

```text
page
limit
```

Example:

```http
GET /api/v1/cities/search?q=par&page=1&limit=20
```

Response:

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 73,
    "totalPages": 4
  }
}
```

For very large searches, cursor pagination can be introduced later.

---

# 65. Sorting

Recommended query convention:

```text
sort=createdAt
sort=-createdAt
```

Example:

```http
GET /api/v1/trips?sort=-startDate
```

Recommended city/activity sort options:

```text
-popularity
-popularity_score
-name
-cost
```

The exact supported options should be whitelisted by the backend.

---

# 66. Filtering Convention

Use query parameters rather than request bodies for simple GET filters.

Example:

```http
GET /api/v1/activities/search
    ?cityId=city-1
    &type=MUSEUM
    &minCost=10
    &maxCost=50
    &minDuration=60
    &maxDuration=240
```

This makes the API easy to consume from the React discovery UI.

---

# 67. Trip Ownership Rules for API

For authenticated trip endpoints:

```text
GET /trips/:tripId
PATCH /trips/:tripId
DELETE /trips/:tripId
```

the backend should perform:

```text
Authenticate user
      ↓
Find trip
      ↓
Check trip.user_id
      ↓
Allow / Deny
```

Failure should return:

```http
403 Forbidden
```

or:

```http
404 Not Found
```

depending on the application's chosen resource-enumeration policy.

---

# 68. Nested Resource Consistency

For:

```http
POST /trips/:tripId/stops/:stopId/activities
```

the backend must verify the full relationship:

```text
Trip exists
  ↓
Stop exists
  ↓
Stop belongs to Trip
  ↓
Trip belongs to Current User
  ↓
Activity exists
  ↓
Activity is valid for Stop's City
```

This avoids cross-trip data manipulation.

---

# 69. Important Business Validation Rules

## Trip

```text
name required
startDate <= endDate
```

## Stop

```text
cityId required
startDate <= endDate
trip.startDate <= stop.startDate
stop.endDate <= trip.endDate
```

## Activity

```text
activity exists
activity belongs to stop's city context
activityDate inside stop date range
startTime <= endTime
```

## Expense

```text
amount >= 0
category valid
currencyCode valid
expense date inside trip range when specified
```

## Share

```text
trip belongs to owner
shareToken unique
expired/inactive link is not public
```

---

# 70. Idempotency Considerations

For sensitive create operations such as:

```text
Create Trip
Create Expense
Copy Trip
Create Share
```

the system can optionally support an idempotency header:

```http
Idempotency-Key: <unique-key>
```

This is especially useful if a user clicks a button twice or a network retry repeats a request.

This is an engineering enhancement, not a source requirement.

---

# 71. File / Image Handling

The brief allows:

- Optional trip cover photo.
- Profile photo.
- Activity/city images.

The API should preferably store **image URLs/references**, not large binary image content directly in PostgreSQL.

For example:

```json
{
  "coverPhotoUrl": "https://storage.example.com/trips/abc.jpg"
}
```

Upload implementation is not defined by the source brief, so the storage provider remains a deployment decision.

---

# 72. Recommended Backend Route Structure

```text
src/
├── routes/
│   ├── auth.routes.js
│   ├── dashboard.routes.js
│   ├── users.routes.js
│   ├── trips.routes.js
│   ├── stops.routes.js
│   ├── activities.routes.js
│   ├── cities.routes.js
│   ├── budget.routes.js
│   ├── sharing.routes.js
│   ├── public.routes.js
│   ├── admin.routes.js
│   └── health.routes.js
│
├── controllers/
├── services/
├── repositories/
├── validators/
├── middleware/
└── utils/
```

A feature-based structure can also be used, provided the API boundaries remain equivalent.

---

# 73. Recommended API Client Structure in React

```text
src/services/api/
├── client
├── authApi
├── dashboardApi
├── tripsApi
├── itineraryApi
├── citiesApi
├── activitiesApi
├── budgetApi
├── sharingApi
├── usersApi
└── adminApi
```

Example:

```javascript
tripsApi.createTrip(payload)
tripsApi.getTrips(params)
tripsApi.getTrip(tripId)
tripsApi.updateTrip(tripId, payload)
tripsApi.deleteTrip(tripId)
```

This keeps API calls out of individual presentation components.

---

# 74. Example Complete React-to-API Flow

## Add Activity

```text
ActivityCard
    ↓
onAddActivity()
    ↓
itineraryApi.addActivity(...)
    ↓
POST /api/v1/trips/:tripId/stops/:stopId/activities
    ↓
Node.js
    ↓
Auth
    ↓
Validation
    ↓
ItineraryService
    ↓
PostgreSQL
    ↓
201 Response
    ↓
React Cache / State Update
    ↓
Activity appears in itinerary
```

---

# 75. API and Database Mapping

| API | Main Tables |
|---|---|
| `POST /auth/signup` | `users` |
| `POST /auth/login` | `users` |
| `GET /users/me` | `users` |
| `GET /dashboard` | `users`, `trips`, `cities`, `expenses` |
| `POST /trips` | `trips` |
| `GET /trips` | `trips`, `trip_stops` |
| `GET /trips/:id` | `trips` |
| `PATCH /trips/:id` | `trips` |
| `DELETE /trips/:id` | `trips` |
| `GET /cities/search` | `cities` |
| `GET /activities/search` | `activities`, `cities` |
| `GET /trips/:id/itinerary` | `trips`, `trip_stops`, `cities`, `trip_activities`, `activities` |
| `POST /trips/:id/stops` | `trip_stops` |
| `PATCH /trips/:id/stops/reorder` | `trip_stops` |
| `POST /stops/:id/activities` | `trip_activities` |
| `PATCH /activities/:id` | `trip_activities` |
| `GET /trips/:id/budget` | `expenses`, `trip_activities`, `trips` |
| `POST /trips/:id/expenses` | `expenses` |
| `POST /trips/:id/share` | `trip_shares` |
| `GET /public/itineraries/:token` | `trip_shares`, `trips`, `trip_stops`, `trip_activities` |
| `POST /public/itineraries/:token/copy` | `trips`, `trip_stops`, `trip_activities`, `expenses` |
| `PATCH /users/me` | `users` |
| `PATCH /users/me/preferences` | `user_preferences` |
| `POST /saved-destinations` | `saved_destinations` |

---

# 76. API Security Checklist

Every protected request should pass through:

```text
1. Authentication
2. Input Validation
3. Authorization
4. Ownership Validation
5. Business Rules
6. Database Operation
```

Additional protections:

```text
HTTPS
Password hashing if application-managed auth
Rate limiting
Secure token/session storage
CORS configuration
Request size limits
Input sanitization/validation
Parameterized queries / safe ORM usage
```

---

# 77. Rate-Limit Priority

Higher-risk endpoints should have stricter limits:

```text
/auth/login
/auth/signup
/auth/forgot-password
/public/itineraries/*
/cities/search
/activities/search
```

This is an engineering recommendation and should be tuned to the final deployment.

---

# 78. Public API Security

The public itinerary endpoint:

```http
GET /api/v1/public/itineraries/:shareToken
```

must expose only intentionally public information.

It must not return:

```text
owner email
owner credentials
private preferences
private saved destinations
private admin information
```

The Share Token should also be sufficiently unpredictable.

---

# 79. API Versioning Strategy

Use:

```text
/api/v1
```

Do not create:

```text
/api/login
/api/trips
```

without a version prefix.

Future breaking changes can then use:

```text
/api/v2
```

without immediately breaking existing clients.

---

# 80. API Documentation Strategy

The implementation should document every endpoint using an API specification such as OpenAPI/Swagger.

Each endpoint should define:

```text
Method
Path
Authentication
Parameters
Request body
Responses
Errors
Example
```

For the hackathon, this is useful for:

- Frontend/backend coordination.
- Faster testing.
- Demo preparation.
- Debugging.

---

# 81. Minimal Mandatory API Set

If implementation time is limited, the minimum API set needed to demonstrate the main hackathon workflow is:

```text
POST   /auth/signup
POST   /auth/login

GET    /dashboard

POST   /trips
GET    /trips
GET    /trips/:tripId
PATCH  /trips/:tripId
DELETE /trips/:tripId

GET    /cities/search

GET    /activities/search

GET    /trips/:tripId/itinerary

POST   /trips/:tripId/stops
PATCH  /trips/:tripId/stops/reorder

POST   /trips/:tripId/stops/:stopId/activities
PATCH  /trips/:tripId/stops/:stopId/activities/:tripActivityId
DELETE /trips/:tripId/stops/:stopId/activities/:tripActivityId
PATCH  /trips/:tripId/stops/:stopId/activities/reorder

GET    /trips/:tripId/budget

POST   /trips/:tripId/share
GET    /public/itineraries/:shareToken
POST   /public/itineraries/:shareToken/copy

GET    /users/me
PATCH  /users/me
PATCH  /users/me/preferences

POST   /saved-destinations
GET    /saved-destinations
DELETE /saved-destinations/:cityId
```

---

# 82. Recommended API Build Order

Build APIs in dependency order:

```text
1. Health
     ↓
2. Auth
     ↓
3. Users
     ↓
4. Trips
     ↓
5. Cities
     ↓
6. Activities
     ↓
7. Stops
     ↓
8. Trip Activities
     ↓
9. Itinerary
     ↓
10. Expenses / Budget
     ↓
11. Sharing
     ↓
12. Profile / Saved
     ↓
13. Admin (Optional)
```

---

# 83. End-to-End Hackathon API Workflow

The primary judging flow becomes:

```text
POST /auth/login
        ↓
GET /dashboard
        ↓
POST /trips
        ↓
GET /cities/search
        ↓
POST /trips/:id/stops
        ↓
GET /activities/search
        ↓
POST /trips/:id/stops/:stopId/activities
        ↓
PATCH /trips/:id/stops/reorder
        ↓
GET /trips/:id/itinerary
        ↓
GET /trips/:id/budget
        ↓
POST /trips/:id/share
        ↓
GET /public/itineraries/:token
        ↓
POST /public/itineraries/:token/copy
```

This directly covers the source brief's main product journey: create a customized multi-city itinerary, add dates and activities, estimate/view costs, visualize the plan, and share it. 

---

# 84. Recommended Route-to-Service Mapping

```text
/auth/*
    → AuthService

/dashboard
    → DashboardService

/users/*
    → UserService / ProfileService

/trips/*
    → TripService

/trips/:id/stops/*
    → ItineraryService

/cities/*
    → CityService

/activities/*
    → ActivityService

/trips/:id/budget/*
    → BudgetService

/trips/:id/share/*
    → SharingService

/public/itineraries/*
    → SharingService

/admin/*
    → AnalyticsService
```

---

# 85. Final API Architecture

```text
                         React Frontend
                               │
                               │ HTTPS / JSON
                               ▼
                     ┌────────────────────┐
                     │   /api/v1          │
                     └─────────┬──────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
        ▼                      ▼                      ▼
      Auth                  Trips                 Discovery
        │                      │                 Cities/Activities
        │                      │                      │
        │                ┌─────┼─────┐                │
        │                ▼     ▼     ▼                │
        │             Stops  Itin. Budget             │
        │                      │                      │
        └──────────────────────┼──────────────────────┘
                               │
                    ┌──────────┴───────────┐
                    │                      │
                    ▼                      ▼
                 Sharing                Users
                    │                      │
                    └──────────┬───────────┘
                               ▼
                         Service Layer
                               │
                               ▼
                        Repository Layer
                               │
                               ▼
                       PostgreSQL — Neon
```

---

# 86. Final API Design Principle

The API should model **resources and domain actions**, not individual UI buttons.

Good:

```text
POST /trips
POST /trips/:tripId/stops
POST /trips/:tripId/stops/:stopId/activities
GET  /trips/:tripId/itinerary
GET  /trips/:tripId/budget
POST /trips/:tripId/share
```

Avoid:

```text
POST /clickAddStopButton
POST /saveCalendarScreen
POST /dashboardData
```

The React UI may have many components, but the backend should remain organized around stable travel-domain resources.

---

# 87. Source Traceability

The API requirements are based on the source brief:

- Authentication: Page 2.
- Dashboard: Pages 2–3.
- Create Trip and My Trips: Page 3. 
- Itinerary Builder: Page 3.
- Itinerary View: Page 4.
- City Search and Activity Search: Page 4. fileciteturn0file0L83-L98
- Budget and Calendar/Timeline: Page 5. fileciteturn0file0L101-L111
- Public Sharing: Page 5. 
- Profile/Settings: Pages 5–6. 
- Admin/Analytics: Page 6, optional. 

The specific endpoint paths, payload formats, status-code conventions, and implementation details in this document are proposed API design decisions derived from those requirements.

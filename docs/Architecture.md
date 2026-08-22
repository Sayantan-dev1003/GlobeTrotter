# GlobeTrotter — System Architecture

## 1. Architecture Overview

GlobeTrotter will use a **three-tier web application architecture** built around the technologies selected by the team:

- **Frontend:** React
- **Backend:** Node.js
- **Database:** PostgreSQL hosted on Neon

The architecture is designed around the requirements in the hackathon brief: authentication, dashboard, trip management, multi-city itinerary construction, city/activity discovery, budgeting, calendar/timeline visualization, public itinerary sharing, profile/settings, and an optional admin dashboard.

The hackathon brief specifically requires a well-designed **relational database** for user-specific itineraries, stops, activities, and estimated expenses. fileciteturn0file0L21-L24 The selected PostgreSQL/Neon architecture is therefore a direct fit for the stated requirement.

---

# 2. High-Level Architecture

```text
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│                         React Web App                           │
│                                                                 │
│  Auth │ Dashboard │ Trips │ Itinerary │ Search │ Budget        │
│       │ Calendar │ Sharing │ Profile │ Admin (Optional)         │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                         HTTPS / JSON
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                       APPLICATION LAYER                         │
│                         Node.js Backend                          │
│                                                                 │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌──────────────┐ │
│ │ Auth       │ │ Trip       │ │ Itinerary  │ │ Discovery    │ │
│ │ Module     │ │ Module     │ │ Module     │ │ Module       │ │
│ └────────────┘ └────────────┘ └────────────┘ └──────────────┘ │
│                                                                 │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌──────────────┐ │
│ │ Budget     │ │ Sharing    │ │ Profile    │ │ Admin        │ │
│ │ Module     │ │ Module     │ │ Module     │ │ Module       │ │
│ └────────────┘ └────────────┘ └────────────┘ └──────────────┘ │
│                                                                 │
│ API Routes → Controllers → Services → Repositories              │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                         SQL / ORM / Driver
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                           DATA LAYER                             │
│                     PostgreSQL — Neon                            │
│                                                                 │
│ Users │ Trips │ Stops │ Cities │ Activities │ Trip Activities  │
│ Budgets │ Expenses │ Shares │ Preferences │ Analytics           │
└─────────────────────────────────────────────────────────────────┘
```

---

# 3. Architectural Style

## 3.1 Recommended Style — Modular Monolith

For this hackathon, the backend should be implemented as a **modular monolith** rather than microservices.

### Why

The product has several logical domains, but they are strongly related:

```text
User
  ↓
Trip
  ↓
Stops
  ↓
Activities
  ↓
Budget / Timeline / Sharing
```

A modular monolith gives the team:

- One backend deployment.
- One PostgreSQL database.
- Simple local development.
- Simple authentication and authorization.
- Fast API development.
- Clear domain boundaries.
- Lower deployment complexity.
- Easier debugging during the hackathon.

The internal modules can still be kept strongly separated so that the application remains maintainable.

### Recommended backend structure

```text
Node.js Application
│
├── Auth Module
├── User Module
├── Trip Module
├── Stop / Itinerary Module
├── City Module
├── Activity Module
├── Budget Module
├── Sharing Module
├── Admin / Analytics Module
│
└── Common Infrastructure
    ├── Database
    ├── Authentication
    ├── Validation
    ├── Error Handling
    ├── Logging
    └── Configuration
```

---

# 4. Frontend Architecture — React

## 4.1 React Application Responsibilities

The React application is responsible for:

- Rendering the UI.
- Client-side navigation.
- Managing interactive state.
- Form handling.
- Input validation at the UI level.
- Calling backend APIs.
- Rendering trip and itinerary data.
- Calendar/timeline interactions.
- Budget visualizations.
- Public itinerary rendering.
- Responsive layouts.

The brief explicitly requires a smooth frontend experience and a dynamic interface that adapts to each user's trip flow. fileciteturn0file0L21-L24

---

## 4.2 Recommended React Structure

```text
src/
│
├── app/
│   ├── routes/
│   ├── providers/
│   └── config/
│
├── pages/
│   ├── auth/
│   ├── dashboard/
│   ├── trips/
│   ├── itinerary/
│   ├── discovery/
│   ├── budget/
│   ├── calendar/
│   ├── sharing/
│   ├── profile/
│   └── admin/
│
├── components/
│   ├── common/
│   ├── layout/
│   ├── trip/
│   ├── itinerary/
│   ├── activity/
│   ├── budget/
│   └── calendar/
│
├── features/
│   ├── auth/
│   ├── trips/
│   ├── itinerary/
│   ├── cities/
│   ├── activities/
│   ├── budget/
│   ├── sharing/
│   ├── profile/
│   └── admin/
│
├── services/
│   └── api/
│
├── hooks/
├── utils/
├── types/
└── styles/
```

### Architectural principle

Keep **page components**, **reusable UI components**, and **backend/API communication** separate.

For example:

```text
ItineraryBuilderPage
       │
       ├── StopList
       ├── StopCard
       ├── ActivityList
       ├── ActivityCard
       └── AddActivityModal
                    │
                    ▼
              itinerary API
```

---

# 5. Backend Architecture — Node.js

## 5.1 Layered Backend

The backend should follow:

```text
Request
   ↓
Route
   ↓
Controller
   ↓
Validation
   ↓
Service
   ↓
Repository / Data Access
   ↓
PostgreSQL
```

### Route Layer

Defines HTTP endpoints.

Example:

```text
POST /api/v1/trips
GET  /api/v1/trips
GET  /api/v1/trips/:tripId
```

### Controller Layer

Responsible for:

- Reading request data.
- Calling the relevant service.
- Returning HTTP responses.
- Mapping expected errors to HTTP status codes.

Controllers should remain thin.

### Service Layer

Contains business logic.

Examples:

```text
TripService
ItineraryService
BudgetService
SharingService
ActivityService
```

This is where rules such as date validation, itinerary ordering, budget calculation, and copy-trip behavior should live.

### Repository Layer

Responsible for PostgreSQL data access.

Example:

```text
UserRepository
TripRepository
StopRepository
ActivityRepository
BudgetRepository
ShareRepository
```

This prevents SQL/database code from being distributed throughout controllers.

---

# 6. Backend Module Boundaries

## 6.1 Authentication Module

Responsibilities:

- Signup.
- Login.
- Authentication.
- Password recovery flow.
- Session/token validation.
- Authentication middleware.

The brief explicitly requires email/password login, signup, forgot-password, and basic validation.

---

## 6.2 User / Profile Module

Responsibilities:

- User profile.
- Profile photo metadata.
- Email/profile updates.
- Language preference.
- Saved destinations.
- Account deletion.

These correspond to the Profile/Settings requirements.

---

## 6.3 Trip Module

Responsibilities:

- Create trip.
- List user's trips.
- Get trip.
- Update trip.
- Delete trip.
- Trip ownership.
- Trip metadata.

The source requires trip creation, trip listing, and edit/view/delete actions.

---

## 6.4 Itinerary Module

Responsibilities:

- Create stops.
- Update stops.
- Delete stops.
- Assign dates.
- Maintain stop order.
- Reorder stops.
- Add activities to stops.
- Reorder activities.
- Generate itinerary view data.

This module represents the central travel-planning workflow.

---

## 6.5 City / Discovery Module

Responsibilities:

- Search cities.
- Filter cities.
- Return destination metadata.
- Provide city information required by the UI.
- Add selected cities as trip stops.

The brief calls for city search with country, cost index, popularity, search, filtering, and “Add to Trip”.

---

## 6.6 Activity Module

Responsibilities:

- Search activities.
- Filter activities by type.
- Filter by cost.
- Filter by duration.
- Return descriptions/images where available.
- Add activity to itinerary.
- Remove activity.

These requirements are explicitly included in the activity-search feature.

---

## 6.7 Budget Module

Responsibilities:

- Calculate trip cost.
- Calculate category totals.
- Calculate daily estimates.
- Calculate average cost per day.
- Identify over-budget days.
- Return chart-ready data.

Required categories:

```text
Transport
Stay
Activities
Meals
```

The brief explicitly requires these cost categories and budget visualizations.

---

## 6.8 Calendar / Timeline Module

This does not necessarily need to be a separate backend domain. It can be a presentation/use-case layer over itinerary data.

Responsibilities:

- Return chronological itinerary data.
- Group activities by date.
- Support activity ordering.
- Support quick edits.
- Provide data required by calendar/timeline views.

The brief requires calendar/timeline visualization, expandable days, drag-to-reorder activities, and quick editing.

---

## 6.9 Sharing Module

Responsibilities:

- Create/share itinerary.
- Generate public share identifier/URL.
- Retrieve public itinerary.
- Enforce read-only access.
- Copy trip functionality.
- Social-share metadata where appropriate.

The brief explicitly requires a public URL, read-only shared itinerary, itinerary summary, social sharing, and “Copy Trip”.

---

## 6.10 Admin / Analytics Module

Optional.

Responsibilities:

- User statistics.
- Trip statistics.
- Popular cities.
- Popular activities.
- Engagement statistics.
- Basic user management.

The brief marks this functionality optional.

---

# 7. Database Architecture — PostgreSQL on Neon

## 7.1 Why PostgreSQL

The hackathon specifically requires a relational database for complex relationships between users, trips, stops, activities, and estimated expenses. fileciteturn0file0L33-L36

PostgreSQL is therefore suitable because the domain has strongly related entities.

The system should use **Neon-hosted PostgreSQL** as the persistent data store.

---

## 7.2 Logical Data Relationships

```text
USER
 │
 ├───────────────< TRIPS
 │                    │
 │                    ├────────< TRIP_STOPS
 │                    │              │
 │                    │              ├────── CITY
 │                    │              │
 │                    │              └──────< STOP_ACTIVITIES
 │                    │                              │
 │                    │                              └──── ACTIVITY
 │                    │
 │                    ├────────< EXPENSES
 │                    │
 │                    └────────< SHARES
 │
 └───────────────< SAVED_DESTINATIONS
```

The exact columns, constraints, indexes, and normalization strategy will be defined separately in `05_DATABASE_SCHEMA.md`.

---

# 8. Database Connection Pattern

The frontend must **never connect directly to Neon/PostgreSQL**.

Correct flow:

```text
React
  │
  │ HTTPS API
  ▼
Node.js Backend
  │
  │ Database Driver / ORM
  ▼
Neon PostgreSQL
```

This keeps:

- Database credentials server-side.
- Authorization logic server-side.
- Business rules server-side.
- SQL access controlled by the backend.

---

# 9. API Boundary

React communicates with the Node.js application through a versioned REST API.

Recommended base path:

```text
/api/v1
```

Example:

```text
React
   │
   ├── POST /api/v1/auth/login
   ├── GET  /api/v1/trips
   ├── POST /api/v1/trips
   ├── GET  /api/v1/trips/:id
   ├── POST /api/v1/trips/:id/stops
   ├── GET  /api/v1/cities/search
   ├── GET  /api/v1/activities/search
   ├── GET  /api/v1/trips/:id/budget
   └── POST /api/v1/trips/:id/share
                    │
                    ▼
              Node.js API
```

The complete endpoint catalog belongs in `04_API_DESIGN.md`.

---

# 10. Authentication Architecture

The source requires account creation, login, and password recovery.

Recommended flow:

```text
                    ┌──────────────┐
                    │    React     │
                    └──────┬───────┘
                           │
                     Login Request
                           │
                           ▼
                    ┌──────────────┐
                    │ Node.js Auth │
                    │    Module    │
                    └──────┬───────┘
                           │
                 Verify Credentials
                           │
                           ▼
                    ┌──────────────┐
                    │  PostgreSQL  │
                    │    Users     │
                    └──────────────┘
                           │
                           ▼
                    Authenticated
                       Session
```

The exact token/session mechanism is an implementation decision and is therefore intentionally not fixed by the source brief.

---

# 11. Request Authorization Flow

For protected resources:

```text
React Request
     │
     ▼
Authentication Middleware
     │
     ├── Not authenticated → 401
     │
     ▼
Authenticated User
     │
     ▼
Authorization / Ownership Check
     │
     ├── Not allowed → 403
     │
     ▼
Controller
     │
     ▼
Service
     │
     ▼
Repository
     │
     ▼
PostgreSQL
```

This is especially important for:

- User trips.
- Trip editing.
- Trip deletion.
- Itinerary modification.
- Profile changes.
- Admin functionality.

---

# 12. Trip Ownership Architecture

A key domain rule is that personal trips belong to their creator.

Recommended flow:

```text
Authenticated User
       │
       ▼
Create Trip
       │
       ▼
trip.user_id = authenticated_user.id
       │
       ▼
PostgreSQL
```

For subsequent access:

```text
GET /trips/:tripId
       │
       ▼
Find trip
       │
       ▼
Check trip.user_id
       │
       ├── Owner → allow
       │
       └── Not owner → deny
```

Public shared access should bypass owner-only restrictions **only for the public read-only representation**.

---

# 13. Itinerary Architecture

The itinerary is the core domain object.

Conceptually:

```text
Trip
 │
 ├── Stop #1
 │    ├── City
 │    ├── Start Date
 │    ├── End Date
 │    └── Activities
 │         ├── Activity A
 │         ├── Activity B
 │         └── Activity C
 │
 ├── Stop #2
 │    ├── City
 │    ├── Start Date
 │    ├── End Date
 │    └── Activities
 │
 └── Stop #3
      ├── City
      ├── Start Date
      ├── End Date
      └── Activities
```

This structure directly supports the source requirement to create customized multi-city itineraries and assign travel dates and activities. fileciteturn0file0L27-L35

---

# 14. Budget Architecture

Budget should be computed from itinerary-related cost data.

```text
Trip
 │
 ├── Transport Costs
 ├── Stay Costs
 ├── Activity Costs
 └── Meal Costs
          │
          ▼
     Budget Service
          │
          ├── Total Cost
          ├── Category Breakdown
          ├── Daily Cost
          ├── Average / Day
          └── Over-Budget Detection
                    │
                    ▼
             React Budget UI
```

This directly supports the brief's required cost breakdown, charts, average daily cost, and over-budget alerts.

---

# 15. Sharing Architecture

The public sharing feature should be isolated from normal trip editing.

```text
Trip Owner
    │
    ▼
Create Share Link
    │
    ▼
Share Record
    │
    ▼
Public URL
    │
    ▼
Public Itinerary API
    │
    ├── Trip Summary
    ├── Stops
    ├── Dates
    ├── Activities
    └── Budget/summary information
             │
             ▼
        Read-Only UI
```

The shared page should not expose the owner's editing APIs.

---

# 16. Copy Trip Architecture

Recommended behavior:

```text
Public Itinerary
      │
      ▼
   Copy Trip
      │
      ▼
Create New Trip
      │
      ├── Copy trip metadata
      ├── Copy stops
      ├── Copy stop ordering
      ├── Copy selected activities
      └── Assign new owner
               │
               ▼
         User's My Trips
```

This preserves the original itinerary while giving the new user their own editable copy.

The source specifically provides a “Copy Trip” action, but does not define the database implementation. The above behavior is therefore an architectural interpretation.

---

# 17. Search Architecture

City and activity search can be implemented as backend query services over the relational dataset.

```text
React Search UI
      │
      ▼
GET /api/v1/cities/search
      │
      ▼
City Service
      │
      ▼
PostgreSQL
      │
      ├── Search
      ├── Country filter
      ├── Region filter
      ├── Cost index
      └── Popularity
```

Similarly:

```text
React Activity Search
      │
      ▼
GET /api/v1/activities/search
      │
      ▼
Activity Service
      │
      ▼
PostgreSQL
      │
      ├── Type
      ├── Cost
      ├── Duration
      └── City
```

The requirements explicitly call for these search/filter dimensions. fileciteturn0file0L83-L98

---

# 18. Frontend State Architecture

The application will have two broad types of state.

## 18.1 Server State

Examples:

- Current user's trips.
- Trip details.
- Cities.
- Activities.
- Budget calculations.
- Shared itinerary.

This state comes from the Node.js API and should be cached/refetched through a dedicated API-state approach.

## 18.2 UI State

Examples:

- Open modal.
- Selected date.
- Current calendar mode.
- Search input.
- Selected filters.
- Drag state.
- Expanded day.
- Form draft.

UI state should remain local to the relevant feature where practical.

---

# 19. Recommended Frontend Data Flow

Example: Adding an activity.

```text
User clicks "Add Activity"
             │
             ▼
React Activity Card
             │
             ▼
POST /api/v1/trips/:tripId/stops/:stopId/activities
             │
             ▼
Node.js Route
             │
             ▼
Activity Controller
             │
             ▼
Itinerary Service
             │
             ▼
Repository
             │
             ▼
Neon PostgreSQL
             │
             ▼
Success Response
             │
             ▼
React Updates Itinerary
             │
             ▼
UI Shows Activity
```

This is the preferred interaction pattern for all mutation workflows.

---

# 20. Error Handling Architecture

Backend errors should be normalized before being returned to React.

Recommended response structure:

```json
{
  "success": false,
  "error": {
    "code": "TRIP_NOT_FOUND",
    "message": "Trip not found"
  }
}
```

Recommended classes of errors:

```text
400 → Invalid request / validation
401 → Authentication required
403 → Forbidden
404 → Resource not found
409 → Conflict
422 → Business-rule validation failure
500 → Unexpected server error
```

The exact status-code policy should be finalized in the API design document.

---

# 21. Validation Architecture

Validation should occur at multiple levels.

```text
React Form Validation
        │
        ▼
Node.js Request Validation
        │
        ▼
Business Rule Validation
        │
        ▼
Database Constraints
```

Examples:

- Required trip name.
- Valid trip dates.
- Stop dates within trip bounds.
- Valid activity references.
- Valid ownership.
- Valid reorder positions.

Frontend validation improves UX, but backend validation remains authoritative.

---

# 22. Security Boundaries

The architecture should enforce the following boundaries:

```text
Browser
  X
  │  Cannot access database directly
  ▼
Node.js API
  │
  ├── Authentication
  ├── Authorization
  ├── Validation
  └── Business Rules
  │
  ▼
Neon PostgreSQL
```

Sensitive configuration such as:

- Database connection string.
- Authentication secrets.
- Server-side credentials.

must remain on the backend and must not be exposed to the React client.

---

# 23. Deployment Architecture

A simple hackathon deployment can use:

```text
                Internet
                   │
        ┌──────────┴──────────┐
        │                     │
        ▼                     ▼
 React Frontend          Node.js API
        │                     │
        │                     ▼
        │               Neon PostgreSQL
        │
        └──── HTTPS API ───────►
```

The exact hosting platform is not specified by the hackathon brief, so deployment provider selection should remain separate from the core architecture.

---

# 24. Observability / Operational Layer

The backend should have basic operational capabilities:

```text
Node.js Backend
    │
    ├── Request Logging
    ├── Error Logging
    ├── Validation Errors
    └── Health Check
```

Recommended health endpoint:

```text
GET /api/v1/health
```

Example result:

```json
{
  "status": "ok"
}
```

This is an engineering recommendation rather than an explicit hackathon requirement.

---

# 25. Recommended Repository Structure

## Backend

```text
backend/
│
├── src/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── validators/
│   ├── utils/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── trips/
│   │   ├── itinerary/
│   │   ├── cities/
│   │   ├── activities/
│   │   ├── budget/
│   │   ├── sharing/
│   │   └── admin/
│   ├── app.*
│   └── server.*
│
├── migrations/
├── seeds/
├── tests/
└── package.json
```

## Frontend

```text
frontend/
│
├── src/
│   ├── app/
│   ├── pages/
│   ├── components/
│   ├── features/
│   ├── services/
│   ├── hooks/
│   ├── utils/
│   ├── types/
│   └── styles/
│
├── public/
└── package.json
```

---

# 26. Architecture Decision Summary

| Area | Decision |
|---|---|
| Frontend | React |
| Backend | Node.js |
| Database | PostgreSQL |
| PostgreSQL Hosting | Neon |
| Backend Style | Modular Monolith |
| API Style | REST |
| API Version | `/api/v1` |
| Database Access | Backend only |
| Frontend → Backend | HTTPS/JSON |
| Backend → DB | PostgreSQL driver/ORM |
| Authentication | Backend-managed authentication |
| Authorization | Middleware + ownership checks |
| Sharing | Dedicated public read-only flow |
| Budget Calculation | Backend service |
| Itinerary | Core domain module |
| Admin | Optional |
| Deployment | Separate frontend/backend + Neon DB |

---

# 27. Core Architecture Principle

The architecture should revolve around the following domain hierarchy:

```text
                    USER
                      │
                      ▼
                    TRIP
                      │
          ┌───────────┼───────────┐
          ▼           ▼           ▼
        STOPS      BUDGET       SHARING
          │
          ▼
        CITY
          │
          ▼
      ACTIVITIES
          │
          ▼
   CALENDAR / TIMELINE
```

The user's primary journey is therefore:

```text
Authenticate
     ↓
Create Trip
     ↓
Add Cities
     ↓
Assign Dates
     ↓
Add Activities
     ↓
Organize / Reorder
     ↓
Calculate Budget
     ↓
View Itinerary
     ↓
View Calendar
     ↓
Share / Copy
```

This directly maps the architecture to the hackathon's stated objective of helping users organize personalized multi-city trips, explore destinations and activities, estimate budgets, visualize the journey, and share plans.

---

# 28. Architecture Boundaries for the Remaining Documents

This document defines **where responsibilities live**. The remaining documents will go deeper:

### `03_DATA_FLOW.md`
Will define how data moves through each important user workflow.

### `04_API_DESIGN.md`
Will define the exact REST endpoints, request/response structures, authentication requirements, status codes, and endpoint ownership.

### `05_DATABASE_SCHEMA.md`
Will define the exact PostgreSQL tables, columns, relationships, constraints, indexes, and normalization.

### `06_USER_ROLES.md`
Will define user/admin permissions and access rules.

### `07_MODULES_PAGE_WISE.md`
Will map each required screen into frontend modules, backend modules, and user interactions.

### `08_DESIGN_AND_UI.md`
Will define the visual system, layouts, components, responsive behavior, and page-by-page UI.

---

## Final Architecture Recommendation

For the hackathon, **do not over-engineer this into microservices**.

Use:

```text
React
  ↓
Node.js Modular Monolith
  ↓
PostgreSQL (Neon)
```

with clear domain modules and layered backend responsibilities.

This gives the team enough structure to demonstrate production-quality engineering while keeping implementation fast enough for a hackathon.

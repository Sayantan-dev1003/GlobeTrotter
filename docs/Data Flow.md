# GlobeTrotter — Data Flow

## 1. Document Purpose

This document defines how data moves through the GlobeTrotter system across the React frontend, Node.js backend, and PostgreSQL database hosted on Neon.

The flow is derived from the hackathon brief and the previously defined architecture:

```text
React Frontend
      ↓
Node.js Backend
      ↓
PostgreSQL — Neon
```

The hackathon brief requires users to create multi-city itineraries, assign travel dates and activities, search destinations and activities, calculate/view budgets, visualize itineraries, and share plans. It also explicitly requires relational storage for users, itineraries, stops, activities, and estimated expenses. 

---

# 2. Global System Data Flow

```text
┌─────────────────────┐
│    React Frontend   │
│                     │
│ Pages + Components  │
│ Forms + UI State    │
└──────────┬──────────┘
           │
           │ HTTPS / JSON
           ▼
┌─────────────────────┐
│    Node.js API      │
│                     │
│ Routes              │
│ Controllers         │
│ Validation          │
│ Services            │
│ Authorization       │
│ Repositories        │
└──────────┬──────────┘
           │
           │ SQL / ORM / Driver
           ▼
┌─────────────────────┐
│ PostgreSQL — Neon   │
│                     │
│ Users               │
│ Trips               │
│ Stops               │
│ Cities              │
│ Activities          │
│ Expenses            │
│ Shares              │
│ Preferences         │
└─────────────────────┘
```

### General Rule

The React client never directly accesses PostgreSQL.

All persistent data flows through the Node.js backend:

```text
React → Node.js → Neon PostgreSQL
React ← Node.js ← Neon PostgreSQL
```

---

# 3. Data Flow Layers

## Layer 1 — Presentation

The React frontend collects user input and displays data.

Examples:

- Login form.
- Trip creation form.
- City search.
- Activity search.
- Itinerary builder.
- Budget dashboard.
- Calendar.
- Public itinerary.
- Profile/settings.

The brief defines these screens and expects the UI to adapt to the user's trip flow. 

---

## Layer 2 — API

The Node.js API receives requests from React.

```text
HTTP Request
     ↓
Route
     ↓
Controller
     ↓
Request Validation
     ↓
Authentication / Authorization
     ↓
Service
```

---

## Layer 3 — Business Logic

Services execute business rules.

Examples:

```text
AuthService
TripService
ItineraryService
CityService
ActivityService
BudgetService
SharingService
ProfileService
```

---

## Layer 4 — Persistence

Repositories interact with PostgreSQL/Neon.

```text
Service
   ↓
Repository
   ↓
PostgreSQL
```

---

# 4. Authentication Data Flow

The brief requires login, signup, forgot-password, email/password fields, and basic validation.

## 4.1 Signup Flow

```text
User
 │
 │ Enter name/email/password
 ▼
React Signup Form
 │
 │ POST /api/v1/auth/signup
 ▼
Node.js Auth Route
 │
 ▼
Auth Controller
 │
 ▼
Request Validation
 │
 ├── Invalid → 400 Response
 │
 ▼
Auth Service
 │
 ▼
Check existing user
 │
 ├── Already exists → Conflict
 │
 ▼
Create User
 │
 ▼
User Repository
 │
 ▼
Neon PostgreSQL
 │
 ▼
Create authentication result
 │
 ▼
Node.js Response
 │
 ▼
React
 │
 ▼
Authenticated Application
```

---

## 4.2 Login Flow

```text
User
 │
 │ Email + Password
 ▼
React Login Form
 │
 │ POST /api/v1/auth/login
 ▼
Node.js
 │
 ▼
Auth Controller
 │
 ▼
Validate Input
 │
 ▼
Auth Service
 │
 ▼
Find User
 │
 ▼
Verify Password
 │
 ├── Invalid → 401
 │
 ▼
Create Auth Session / Token
 │
 ▼
Response
 │
 ▼
React
 │
 ▼
Authenticated User
 │
 ▼
Dashboard
```

---

## 4.3 Authenticated Request Flow

Once authenticated:

```text
React
 │
 │ API Request + Authentication Credential
 ▼
Node.js API
 │
 ▼
Authentication Middleware
 │
 ├── Invalid → 401
 │
 ▼
Authenticated User Context
 │
 ▼
Authorization / Ownership Check
 │
 ▼
Controller → Service → Repository
 │
 ▼
Neon PostgreSQL
```

The authenticated user identity should be available to downstream business logic so that personal trips and profile data are associated with the correct user.

---

# 5. Dashboard Data Flow

The dashboard is the central hub for trips, quick actions, destination inspiration, and budget highlights.

```text
React Dashboard
      │
      ├── Request current user
      │
      ├── Request recent/upcoming trips
      │
      ├── Request recommended/popular cities
      │
      └── Request budget highlights
                    │
                    ▼
              Node.js API
                    │
          ┌─────────┼─────────┐
          ▼         ▼         ▼
       User      Trip/Data  Discovery
       Service    Service    Service
          │         │         │
          └─────────┼─────────┘
                    ▼
             PostgreSQL
                    │
                    ▼
             Aggregated API
                    │
                    ▼
             React Dashboard
```

The backend should return data in a dashboard-oriented response instead of forcing React to reconstruct the entire dashboard from many unrelated database records.

---

# 6. Create Trip Data Flow

The Create Trip screen requires trip name, start/end dates, description, optional cover photo, and save functionality.

```text
User enters trip details
            │
            ▼
React Create Trip Form
            │
            │ POST /api/v1/trips
            ▼
Node.js Trip Controller
            │
            ▼
Validate Request
            │
            ├── Invalid → 400
            │
            ▼
Trip Service
            │
            ├── Validate dates
            ├── Assign authenticated owner
            └── Prepare trip record
            │
            ▼
Trip Repository
            │
            ▼
Neon PostgreSQL
            │
            ▼
Created Trip
            │
            ▼
Node.js Response
            │
            ▼
React
            │
            ▼
Open itinerary planning flow
```

---

# 7. My Trips Data Flow

The My Trips screen displays user-created trips with summary information and view/edit/delete actions.

## Read Flow

```text
React My Trips
      │
      │ GET /api/v1/trips
      ▼
Trip Controller
      │
      ▼
Trip Service
      │
      ▼
Trip Repository
      │
      ▼
PostgreSQL
      │
      ▼
User's Trips
      │
      ▼
Trip Summary Response
      │
      ▼
React Trip Cards
```

## Ownership Rule

The repository query/service layer must ensure the returned trips belong to the authenticated user.

Conceptually:

```text
authenticated_user_id
        │
        ▼
SELECT user-owned trips
        │
        ▼
Trip List
```

---

# 8. Itinerary Builder Data Flow

The Itinerary Builder is the most important write workflow because it combines destinations, dates, activities, and ordering.

The brief specifically requires adding stops, selecting cities, assigning dates, adding activities, and reordering cities.

---

## 8.1 Load Existing Itinerary

```text
React Itinerary Builder
          │
          │ GET /api/v1/trips/:tripId/itinerary
          ▼
Trip / Itinerary Controller
          │
          ▼
Authorization
          │
          ▼
Itinerary Service
          │
          ▼
Repository
          │
          ├── Trip
          ├── Stops
          ├── Cities
          └── Activities
          │
          ▼
PostgreSQL
          │
          ▼
Structured Itinerary
          │
          ▼
React
```

The response should already be organized in the hierarchy needed by the frontend:

```text
Trip
 ├── Stop
 │    ├── City
 │    └── Activities
 ├── Stop
 │    ├── City
 │    └── Activities
 └── Stop
      ├── City
      └── Activities
```

---

# 9. Add City / Stop Data Flow

```text
User clicks "Add Stop"
          │
          ▼
React City Search
          │
          │ Search city
          ▼
GET /api/v1/cities/search?q=...
          │
          ▼
City Service
          │
          ▼
PostgreSQL / City Data
          │
          ▼
Search Results
          │
          ▼
React
          │
          │ User selects city
          ▼
POST /api/v1/trips/:tripId/stops
          │
          ▼
Itinerary Service
          │
          ├── Verify trip ownership
          ├── Verify city
          ├── Validate dates/order
          └── Create stop
          │
          ▼
PostgreSQL
          │
          ▼
Created Stop
          │
          ▼
React Itinerary Builder
```

The city-search UI is expected to expose country, cost index, popularity, filters, and an “Add to Trip” action.

---

# 10. Reorder Stops Data Flow

The brief requires the ability to reorder cities/stops.

```text
User drags Stop B
       │
       ▼
React
       │
       │ PATCH /api/v1/trips/:tripId/stops/reorder
       ▼
Node.js
       │
       ▼
Authorization
       │
       ▼
Itinerary Service
       │
       ├── Validate stop IDs
       ├── Validate ownership
       └── Recalculate ordering
       │
       ▼
PostgreSQL
       │
       ▼
Updated Stop Order
       │
       ▼
Response
       │
       ▼
React
```

A typical logical representation is:

```text
Before:
1. Paris
2. Rome
3. Berlin

After:
1. Paris
2. Berlin
3. Rome
```

---

# 11. Activity Search Data Flow

The brief requires activity discovery with filters for type, cost, and duration and supports quick information such as descriptions and images.

```text
User selects city/stop
          │
          ▼
React Activity Search
          │
          │ GET /api/v1/activities/search
          │    ?cityId=...
          │    &type=...
          │    &cost=...
          │    &duration=...
          ▼
Activity Controller
          │
          ▼
Activity Service
          │
          ▼
Activity Repository
          │
          ▼
PostgreSQL
          │
          ▼
Filtered Activities
          │
          ▼
React Activity Cards
```

---

# 12. Add Activity to Itinerary Data Flow

```text
User clicks "Add Activity"
           │
           ▼
React Activity Card
           │
           │ POST /api/v1/trips/:tripId/stops/:stopId/activities
           ▼
Node.js API
           │
           ▼
Authorization
           │
           ▼
Itinerary Service
           │
           ├── Verify trip
           ├── Verify stop
           ├── Verify activity
           ├── Validate date/time
           └── Create assignment
           │
           ▼
PostgreSQL
           │
           ▼
Trip Activity Entry
           │
           ▼
Response
           │
           ▼
React Itinerary
```

---

# 13. Activity Reordering Data Flow

The calendar/timeline requirements include drag-to-reorder activities. 

```text
User drags Activity
        │
        ▼
React Calendar / Timeline
        │
        │ PATCH reorder request
        ▼
Node.js
        │
        ▼
Itinerary Service
        │
        ├── Validate activity belongs to stop
        ├── Validate ownership
        └── Update ordering/time placement
        │
        ▼
PostgreSQL
        │
        ▼
Updated Itinerary
        │
        ▼
React refresh/update
```

---

# 14. Itinerary View Data Flow

The Itinerary View must support day-wise layout, city headers, activity blocks with time/cost, and calendar/list toggling.

```text
React Itinerary View
        │
        │ GET /api/v1/trips/:tripId/itinerary
        ▼
Node.js
        │
        ▼
Itinerary Service
        │
        ├── Load trip
        ├── Load stops
        ├── Load cities
        └── Load activities
        │
        ▼
PostgreSQL
        │
        ▼
Structured Itinerary Response
        │
        ▼
React
        │
        ├── List View
        └── Calendar View
```

The frontend can transform the same structured itinerary data into different visual modes without storing duplicate itinerary data.

---

# 15. Calendar / Timeline Data Flow

The calendar/timeline is a presentation of itinerary data.

```text
PostgreSQL
     │
     ▼
Itinerary Service
     │
     ├── Dates
     ├── Stops
     ├── Activities
     ├── Activity times
     └── Ordering
     │
     ▼
Calendar-ready response
     │
     ▼
React Calendar / Timeline
     │
     ├── Expand Day
     ├── Drag Activity
     └── Quick Edit
```

The source explicitly expects a calendar component, expandable days, drag-to-reorder activities, and quick editing. 

---

# 16. Budget Data Flow

The budget screen is required to show total cost, category breakdown, average daily cost, charts, and over-budget days.

## 16.1 Budget Read Flow

```text
React Budget Screen
        │
        │ GET /api/v1/trips/:tripId/budget
        ▼
Budget Controller
        │
        ▼
Budget Service
        │
        ├── Load trip
        ├── Load relevant expenses/costs
        ├── Calculate category totals
        ├── Calculate daily totals
        ├── Calculate average/day
        └── Detect over-budget days
        │
        ▼
PostgreSQL
        │
        ▼
Budget Result
        │
        ▼
React
        │
        ├── Total
        ├── Category Charts
        ├── Daily Cost
        └── Over-Budget Alerts
```

---

# 17. Budget Calculation Flow

Conceptually:

```text
Transport Costs
       │
Stay Costs
       │
Activity Costs
       │
Meal Costs
       │
       ▼
Budget Service
       │
       ├───────────────┐
       ▼               ▼
Total Trip Cost    Daily Cost
       │               │
       │               └──→ Average Cost / Day
       │
       └──→ Category Breakdown
                    │
                    └──→ Charts
```

The exact estimation formulas are not defined by the hackathon brief, so they should be specified during implementation rather than treated as source-mandated formulas.

---

# 18. Over-Budget Detection Flow

```text
Trip Budget / Limit
        │
        ▼
Budget Service
        │
        ▼
Daily Estimated Spending
        │
        ▼
Compare
        │
        ├── Within Limit
        │
        └── Above Limit
                  │
                  ▼
            Over-Budget Flag
                  │
                  ▼
             React Alert
```

The brief requires alerts for over-budget days but does not specify the exact threshold configuration.

---

# 19. Public Sharing Data Flow

The brief requires a public URL, itinerary summary, read-only presentation, social sharing, and Copy Trip functionality. 

## 19.1 Create Share Link

```text
Trip Owner
      │
      ▼
React Share Action
      │
      │ POST /api/v1/trips/:tripId/share
      ▼
Sharing Controller
      │
      ▼
Authorization
      │
      ▼
Sharing Service
      │
      ├── Validate trip ownership
      ├── Create share record
      └── Generate public identifier
      │
      ▼
PostgreSQL
      │
      ▼
Public Share ID
      │
      ▼
React
      │
      ▼
Public URL
```

---

# 20. Public Itinerary Read Flow

```text
Viewer opens public URL
          │
          ▼
React Public Itinerary Page
          │
          │ GET /api/v1/public/itineraries/:shareId
          ▼
Node.js Public Share Route
          │
          ▼
Sharing Service
          │
          ▼
Find valid share
          │
          ▼
Load shared trip data
          │
          ├── Trip Summary
          ├── Stops
          ├── Cities
          └── Activities
          │
          ▼
Read-Only Response
          │
          ▼
React Public View
```

No owner-edit endpoint should be exposed through this public flow.

---

# 21. Copy Trip Data Flow

The public view includes a “Copy Trip” action. 

Recommended flow:

```text
Viewer
  │
  │ Click Copy Trip
  ▼
React
  │
  │ POST /api/v1/public/itineraries/:shareId/copy
  ▼
Node.js
  │
  ▼
Sharing Service
  │
  ├── Validate share
  ├── Read source trip
  ├── Create new trip
  ├── Copy stops
  └── Copy selected itinerary data
  │
  ▼
PostgreSQL
  │
  ▼
New Trip Owned by Viewer
  │
  ▼
Response
  │
  ▼
React
  │
  ▼
My Trips / Trip Editor
```

The exact copy policy is not defined by the brief; this document treats the action as creating a separate editable trip rather than changing ownership of the original.

---

# 22. Profile / Settings Data Flow

The Profile/Settings page includes editable name, photo, email, language preference, account deletion, and saved destinations. 

## Update Profile

```text
User edits profile
        │
        ▼
React Settings
        │
        │ PATCH /api/v1/users/me
        ▼
User Controller
        │
        ▼
Validation
        │
        ▼
Profile Service
        │
        ▼
User Repository
        │
        ▼
PostgreSQL
        │
        ▼
Updated Profile
        │
        ▼
React
```

---

# 23. Saved Destinations Data Flow

```text
User clicks Save Destination
          │
          ▼
React
          │
          │ POST saved destination
          ▼
User/Profile Service
          │
          ▼
PostgreSQL
          │
          ▼
Saved Destination
          │
          ▼
Profile / Discovery UI
```

---

# 24. Account Deletion Data Flow

```text
User requests account deletion
          │
          ▼
React
          │
          │ DELETE /api/v1/users/me
          ▼
Node.js
          │
          ▼
Authentication
          │
          ▼
Profile Service
          │
          ├── Apply account-deletion policy
          ├── Handle related data
          └── Delete/deactivate account
          │
          ▼
PostgreSQL
          │
          ▼
Success
          │
          ▼
React
          │
          ▼
Signed-out state
```

The source requires an account-delete capability but does not define whether related trips should be hard-deleted, anonymized, or retained. That policy must be decided during implementation.

---

# 25. Admin / Analytics Data Flow

The Admin Dashboard is optional in the brief. When implemented, it should be isolated behind admin authorization. 

```text
Admin
 │
 ▼
React Admin Dashboard
 │
 │ GET /api/v1/admin/analytics
 ▼
Node.js
 │
 ▼
Admin Authorization
 │
 ├── Non-admin → 403
 │
 ▼
Analytics Service
 │
 ├── Trip statistics
 ├── User engagement
 ├── Popular cities
 └── Popular activities
 │
 ▼
PostgreSQL
 │
 ▼
Aggregated Analytics
 │
 ▼
React Charts / Tables
```

---

# 26. Search Data Flow — Complete

## City Search

```text
Search Input
    ↓
React
    ↓
GET /cities/search
    ↓
Node.js
    ↓
City Service
    ↓
PostgreSQL
    ↓
City Results
    ↓
React
```

## Activity Search

```text
Search + Filters
    ↓
React
    ↓
GET /activities/search
    ↓
Node.js
    ↓
Activity Service
    ↓
PostgreSQL
    ↓
Activity Results
    ↓
React
```

---

# 27. Complete Trip Creation Data Flow

This represents the most important end-to-end hackathon workflow.

```text
┌──────────────────────┐
│ 1. Create Trip       │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 2. Save Trip         │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 3. Search City       │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 4. Add Stop          │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 5. Assign Dates      │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 6. Search Activities │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 7. Add Activities    │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 8. Reorder Stops     │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 9. Reorder Activities│
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 10. Calculate Budget │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 11. View Itinerary   │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 12. Calendar/Timeline│
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 13. Share Trip       │
└──────────────────────┘
```

---

# 28. End-to-End Request Lifecycle

Every authenticated mutation should approximately follow this flow:

```text
User Action
    │
    ▼
React Event Handler
    │
    ▼
API Client
    │
    ▼
HTTP Request
    │
    ▼
Node.js Route
    │
    ▼
Authentication
    │
    ▼
Authorization
    │
    ▼
Validation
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
Neon PostgreSQL
    │
    ▼
Repository Result
    │
    ▼
Service Result
    │
    ▼
Controller Response
    │
    ▼
JSON Response
    │
    ▼
React State Update
    │
    ▼
UI Update
```

---

# 29. Read vs Write Data Flows

## 29.1 Read Operation

Example: opening a trip.

```text
React
 ↓
GET /trips/:id
 ↓
Route
 ↓
Auth
 ↓
Authorization
 ↓
Controller
 ↓
Service
 ↓
Repository
 ↓
PostgreSQL
 ↓
Result
 ↓
React
```

## 29.2 Write Operation

Example: adding an activity.

```text
React
 ↓
POST /trips/:id/stops/:stopId/activities
 ↓
Route
 ↓
Auth
 ↓
Authorization
 ↓
Validation
 ↓
Controller
 ↓
Service
 ↓
Repository
 ↓
PostgreSQL
 ↓
Created Record
 ↓
React
```

---

# 30. Error Data Flow

Errors should move back through the same boundary in normalized form.

```text
PostgreSQL / Business Rule / Validation
                │
                ▼
          Service catches/maps
                │
                ▼
            Controller
                │
                ▼
         Error Middleware
                │
                ▼
          HTTP Error JSON
                │
                ▼
              React
                │
                ▼
        User-friendly UI
```

Example:

```json
{
  "success": false,
  "error": {
    "code": "TRIP_NOT_FOUND",
    "message": "Trip not found"
  }
}
```

The frontend should display an appropriate message without exposing internal SQL or server details.

---

# 31. Data Ownership Flow

Ownership is important because most travel data is private until explicitly shared.

```text
Authenticated User
        │
        ▼
Trip
        │
        ├── Stops
        │      └── Activities
        │
        ├── Budget / Expenses
        │
        └── Share Record
```

Normal editing:

```text
User → Own Trip → Edit
```

Public access:

```text
Any Viewer → Shared Itinerary → Read Only
```

Copy flow:

```text
Viewer → Copy Shared Trip → New Trip → Viewer Owns New Copy
```

---

# 32. Data Flow Boundaries

The following boundaries should remain strict.

## Frontend Boundary

React may:

- Collect input.
- Display data.
- Maintain UI state.
- Call APIs.

React must not:

- Connect directly to PostgreSQL.
- Store database credentials.
- Implement authoritative ownership checks.

## Backend Boundary

Node.js must:

- Authenticate requests.
- Authorize access.
- Validate input.
- Apply business rules.
- Calculate derived budget information.
- Mediate all database access.

## Database Boundary

PostgreSQL/Neon must:

- Persist application data.
- Enforce relational integrity.
- Support queries/aggregations.
- Maintain relationships between domain entities.

---

# 33. Data Flow for the Core Domain

The central data dependency can be represented as:

```text
USER
  │
  └── creates
        │
        ▼
       TRIP
        │
        ├── contains
        ▼
      STOPS
        │
        ├── references
        ▼
      CITIES
        │
        └── has
             ▼
        ACTIVITIES
             │
             ▼
       ITINERARY VIEW
             │
             ├── Calendar
             └── Timeline

TRIP
 │
 └── contributes to
        ▼
      BUDGET

TRIP
 │
 └── creates
        ▼
      SHARE
        │
        ▼
 PUBLIC ITINERARY
```

---

# 34. Recommended API-to-Flow Mapping

| User Flow | Primary API Area | Main Backend Service |
|---|---|---|
| Signup | `/auth` | AuthService |
| Login | `/auth` | AuthService |
| Dashboard | `/users`, `/trips`, `/cities` | Dashboard/Trip/City Services |
| Create Trip | `/trips` | TripService |
| My Trips | `/trips` | TripService |
| Add Stop | `/trips/:id/stops` | ItineraryService |
| Reorder Stops | `/trips/:id/stops/reorder` | ItineraryService |
| Search Cities | `/cities/search` | CityService |
| Search Activities | `/activities/search` | ActivityService |
| Add Activity | `/trips/:id/stops/:stopId/activities` | ItineraryService |
| Reorder Activities | `/trips/:id/stops/:stopId/activities/reorder` | ItineraryService |
| Itinerary | `/trips/:id/itinerary` | ItineraryService |
| Budget | `/trips/:id/budget` | BudgetService |
| Share Trip | `/trips/:id/share` | SharingService |
| Public Itinerary | `/public/itineraries/:shareId` | SharingService |
| Copy Trip | `/public/itineraries/:shareId/copy` | SharingService |
| Profile | `/users/me` | ProfileService |
| Admin | `/admin/*` | AnalyticsService |

Exact endpoint definitions, parameters, request schemas, and response schemas will be finalized in `04_API_DESIGN.md`.

---

# 35. Data Consistency Principles

Because trip data spans multiple related entities, mutations should preserve consistency.

For example, adding an activity should not result in:

```text
Activity Assignment
       ↓
missing Stop
```

Similarly, deleting a trip should not leave uncontrolled orphaned itinerary data.

The detailed foreign-key and cascade rules belong in the database schema document.

For multi-record operations, the backend should treat the logical mutation as one business operation and use database transactions where necessary.

---

# 36. Data Flow Priority for the Hackathon Demo

The most important flow to make completely reliable is:

```text
Login
  ↓
Create Trip
  ↓
Add Multiple Cities
  ↓
Assign Dates
  ↓
Add Activities
  ↓
Reorder
  ↓
Budget Calculation
  ↓
Itinerary View
  ↓
Calendar
  ↓
Public Share
  ↓
Copy Trip
```

This single flow demonstrates the majority of the required product functionality.

The hackathon brief's stated mission centers on organizing personalized trips, exploring cities and activities, estimating budgets, visualizing plans, and sharing them. 

---

# 37. Final Data Flow Architecture

```text
                              ┌───────────────────┐
                              │       USER        │
                              └─────────┬─────────┘
                                        │
                                        ▼
                              ┌───────────────────┐
                              │   React Frontend  │
                              │                   │
                              │ Auth              │
                              │ Dashboard         │
                              │ Trips             │
                              │ Itinerary         │
                              │ Search            │
                              │ Budget            │
                              │ Calendar          │
                              │ Sharing           │
                              │ Profile           │
                              └─────────┬─────────┘
                                        │
                                  HTTPS / JSON
                                        │
                                        ▼
                              ┌───────────────────┐
                              │   Node.js API     │
                              │                   │
                              │ Auth              │
                              │ Users             │
                              │ Trips             │
                              │ Itinerary         │
                              │ Cities            │
                              │ Activities        │
                              │ Budget            │
                              │ Sharing           │
                              │ Admin             │
                              └─────────┬─────────┘
                                        │
                           Validation / Business Logic
                                        │
                                        ▼
                              ┌───────────────────┐
                              │ Repository Layer  │
                              └─────────┬─────────┘
                                        │
                                   SQL / ORM
                                        │
                                        ▼
                              ┌───────────────────┐
                              │ Neon PostgreSQL   │
                              │                   │
                              │ Users             │
                              │ Trips             │
                              │ Stops             │
                              │ Cities            │
                              │ Activities        │
                              │ Expenses          │
                              │ Shares            │
                              │ Preferences       │
                              └───────────────────┘
```

---

## Final Principle

The data architecture should make the following lifecycle possible without duplicating or disconnecting data:

```text
USER
  ↓
TRIP
  ↓
STOPS
  ↓
CITIES + ACTIVITIES
  ↓
ITINERARY
  ↓
BUDGET
  ↓
CALENDAR / TIMELINE
  ↓
SHARING
```

The frontend should primarily **request and present state**, the Node.js backend should **validate, authorize, transform, and apply business logic**, and Neon PostgreSQL should **persist the relational source of truth**.

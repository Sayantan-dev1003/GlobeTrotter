# GlobeTrotter — Modules Description (Page-Wise)

## 1. Document Purpose

This document converts the GlobeTrotter hackathon brief into a **page-wise module specification**.

For every application page, the document defines:

- Purpose of the page.
- What the user can do.
- Frontend modules/components.
- Backend modules/services involved.
- Main data involved.
- Key user interactions.
- Expected navigation/output.
- Dependencies on other modules.

The source brief defines **13 screens/modules**, with the Admin / Analytics Dashboard explicitly marked optional.

---

# 2. Complete Module Map

```text
GlobeTrotter
│
├── 01. Authentication
│   ├── Login
│   ├── Signup
│   └── Forgot Password
│
├── 02. Dashboard / Home
│
├── 03. Create Trip
│
├── 04. My Trips
│
├── 05. Itinerary Builder
│
├── 06. Itinerary View
│
├── 07. City Search
│
├── 08. Activity Search
│
├── 09. Trip Budget & Cost Breakdown
│
├── 10. Trip Calendar / Timeline
│
├── 11. Shared / Public Itinerary
│
├── 12. User Profile / Settings
│
└── 13. Admin / Analytics Dashboard
       └── Optional
```

The brief describes the application as an end-to-end travel-planning platform covering multi-city planning, discovery, budgeting, visualization, and sharing.

---

# 3. Global Module Architecture

Each page should not become an isolated feature. Modules should share common domain services.

```text
                    ┌──────────────────────┐
                    │    React Frontend    │
                    └──────────┬───────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
        ▼                      ▼                      ▼
   Auth Modules          Trip Modules          Discovery
        │                      │                      │
        │               ┌──────┼──────┐               │
        │               ▼      ▼      ▼               │
        │           Stops   Activities Budget         │
        │               │      │      │               │
        └───────────────┴──────┴──────┴───────────────┘
                               │
                               ▼
                        Node.js Backend
                               │
                               ▼
                        Neon PostgreSQL
```

---

# 4. Module 01 — Authentication

## Page(s)

- Login
- Signup
- Forgot Password

## Source Requirement

The brief defines authentication as the application entry point and specifies:

- Username(Email).
- Password.
- First Name.
- Last Name.
- Phone Number.
- City.
- Country.
- Photo.
- Login.
- Signup.
- Forgot Password.
- Basic validation.

fileciteturn0file0L41-L52

## Purpose

Allows users to create or access an account before managing personal travel plans.

---

## 4.1 Frontend Module

```text
features/auth/
├── pages/
│   ├── LoginPage
│   ├── SignupPage
│   └── ForgotPasswordPage
│
├── components/
│   ├── AuthForm
│   ├── EmailField
│   ├── PasswordField
│   └── AuthButton
│
└── services/
    └── authApi
```

## 4.2 Backend Module

```text
auth/
├── routes
├── controller
├── service
├── repository
├── validator
└── middleware
```

## 4.3 Main Data

```text
users
authentication/session data
```

## 4.4 Main Interactions

```text
Login
 → authenticate
 → establish authenticated state
 → Dashboard

Signup
 → create account
 → authenticate
 → Dashboard

Forgot Password
 → initiate recovery
```

## 4.5 Dependencies

```text
Auth
 ↓
Dashboard
 ↓
All protected modules
```

---

# 5. Module 02 — Dashboard / Home

## Source Requirement

The Dashboard is the central hub showing:

- Welcome message.
- Recent trips.
- “Plan New Trip”.
- Recommended destinations.
- Budget highlights.

fileciteturn0file0L47-L57

## Purpose

Give the user one place to:

- Continue an existing trip.
- Start planning a new trip.
- Discover destinations.
- See relevant budget information.

---

## 5.1 Frontend Structure

```text
pages/dashboard/
├── DashboardPage
│
├── components/
│   ├── WelcomeHeader
│   ├── UpcomingTrips
│   ├── RecentTrips
│   ├── PlanNewTripButton
│   ├── RecommendedDestinations
│   └── BudgetHighlights
```

## 5.2 Backend Dependencies

```text
User Service
Trip Service
City/Discovery Service
Budget Service
```

## 5.3 Main Data

```text
users
trips
cities
trip_stops
expenses
```

## 5.4 Main Actions

```text
Plan New Trip → Create Trip
Trip Card     → Trip / Itinerary
Destination   → City Search / Discovery
Budget Card   → Budget
```

## 5.5 Module Output

A personalized home page for the authenticated user.

---

# 6. Module 03 — Create Trip

## Source Requirement

The Create Trip screen requires:

- Trip name.
- Start date.
- End date.
- Description.
- Optional cover photo.
- Save button.

fileciteturn0file0L58-L63

## Purpose

Creates the root `trip` object from which the itinerary is built.

---

## 6.1 Frontend Structure

```text
pages/trips/
└── CreateTripPage

components/
├── TripNameField
├── DateRangePicker
├── DescriptionField
├── CoverPhotoUploader
└── SaveTripButton
```

## 6.2 Backend

```text
TripController
TripService
TripRepository
TripValidator
```

## 6.3 Database

Primary table:

```text
trips
```

## 6.4 Flow

```text
User enters trip details
        ↓
Validate
        ↓
POST /trips
        ↓
Create trip
        ↓
Return trip ID
        ↓
Open Itinerary Builder
```

## 6.5 Important Business Rules

```text
start_date <= end_date
trip belongs to authenticated user
```

---

# 7. Module 04 — My Trips

## Source Requirement

The My Trips page provides a list of user-created trips with:

- Name.
- Date range.
- Destination count.
- View.
- Edit.
- Delete.

fileciteturn0file0L64-L67

## Purpose

Acts as the user's personal trip management workspace.

---

## 7.1 Frontend Structure

```text
pages/trips/
└── MyTripsPage

components/
├── TripGrid
├── TripCard
├── TripStatus
├── TripActions
├── EditTripButton
└── DeleteTripDialog
```

## 7.2 Backend

```text
TripController
TripService
TripRepository
```

## 7.3 Database

```text
trips
trip_stops
cities
```

## 7.4 Trip Card Data

```text
Trip Name
Date Range
Number of Stops
Cover Image
Status
```

## 7.5 User Actions

```text
View
 ↓
Itinerary View

Edit
 ↓
Itinerary Builder / Trip Details

Delete
 ↓
Confirmation
 ↓
Delete Trip
```

---

# 8. Module 05 — Itinerary Builder

## Source Requirement

The Itinerary Builder is the central planning interface.

It allows the user to:

- Add stops.
- Select cities.
- Assign travel dates.
- Assign activities.
- Reorder cities.

fileciteturn0file0L68-L75

## Purpose

Build the actual multi-city travel plan.

---

# 8.1 Frontend Structure

```text
pages/itinerary/
└── ItineraryBuilderPage

components/
├── ItineraryHeader
├── StopList
├── StopCard
├── AddStopButton
├── StopDatePicker
├── StopReorderList
├── ActivityList
├── ActivityCard
├── AddActivityButton
└── ItinerarySaveIndicator
```

---

# 8.2 Backend Modules

```text
TripService
ItineraryService
CityService
ActivityService
```

---

# 8.3 Database

```text
trips
trip_stops
cities
trip_activities
activities
```

---

# 8.4 Core Structure

```text
TRIP
 │
 ├── STOP 1
 │    ├── City
 │    ├── Dates
 │    └── Activities
 │
 ├── STOP 2
 │    ├── City
 │    ├── Dates
 │    └── Activities
 │
 └── STOP 3
      ├── City
      ├── Dates
      └── Activities
```

---

# 8.5 Main Interactions

### Add Stop

```text
Add Stop
 ↓
City Search
 ↓
Select City
 ↓
Set Dates
 ↓
Save Stop
```

### Reorder Stop

```text
Drag Stop
 ↓
Update stop_order
 ↓
Persist
```

### Add Activity

```text
Open Activity Search
 ↓
Filter
 ↓
Select Activity
 ↓
Assign date/time
 ↓
Add to Stop
```

### Reorder Activity

```text
Drag Activity
 ↓
Update activity_order
 ↓
Persist
```

---

# 8.6 Important Module Rule

This is the **core domain module**.

Most major features depend on the itinerary state:

```text
Itinerary
 ├── View
 ├── Calendar
 ├── Budget
 └── Share
```

---

# 9. Module 06 — Itinerary View

## Source Requirement

The Itinerary View provides:

- Day-wise layout.
- City headers.
- Activity blocks.
- Time.
- Cost.
- Calendar/list toggle.

fileciteturn0file0L78-L82

## Purpose

Provides a clean read-oriented view of the completed plan.

---

## 9.1 Frontend Structure

```text
pages/itinerary/
└── ItineraryViewPage

components/
├── ItinerarySummary
├── CitySection
├── DaySection
├── ActivityBlock
├── ActivityTime
├── ActivityCost
└── ViewModeToggle
```

## 9.2 Backend

Primary dependency:

```text
ItineraryService
```

## 9.3 Data

```text
trip
trip_stops
cities
trip_activities
activities
```

## 9.4 View Modes

```text
LIST
CALENDAR
```

The same itinerary data should support both modes rather than creating separate storage structures.

---

# 10. Module 07 — City Search

## Source Requirement

The City Search screen must provide:

- Search bar.
- City list.
- Country.
- Cost index.
- Popularity.
- Add to Trip.
- Country/region filters.

fileciteturn0file0L83-L88

## Purpose

Allows users to discover and select destinations for their itinerary.

---

## 10.1 Frontend Structure

```text
pages/discovery/
└── CitySearchPage

components/
├── CitySearchBar
├── CityFilterPanel
├── CityCard
├── CostIndex
├── PopularityScore
└── AddToTripButton
```

## 10.2 Backend

```text
CityController
CityService
CityRepository
```

## 10.3 Database

```text
cities
```

## 10.4 Search Inputs

```text
query
country
region
```

## 10.5 Result Data

```text
name
country
region
cost_index
popularity
image
description
```

## 10.6 Main Flows

```text
City Search
 ↓
Result
 ↓
Add to Trip
 ↓
Trip Stop
```

or:

```text
City Search
 ↓
Save Destination
 ↓
Saved Destinations
```

---

# 11. Module 08 — Activity Search

## Source Requirement

The Activity Search screen allows users to:

- Browse activities.
- Filter by type.
- Filter by cost.
- Filter by duration.
- Add/remove activities.
- View descriptions/images.

fileciteturn0file0L89-L98

## Purpose

Enrich individual city stops with experiences.

---

## 11.1 Frontend Structure

```text
pages/discovery/
└── ActivitySearchPage

components/
├── ActivitySearchBar
├── ActivityFilters
├── ActivityCard
├── ActivityImage
├── ActivityCost
├── ActivityDuration
├── ActivityDetails
├── AddActivityButton
└── RemoveActivityButton
```

## 11.2 Backend

```text
ActivityController
ActivityService
ActivityRepository
```

## 11.3 Database

```text
activities
cities
trip_activities
```

## 11.4 Search Inputs

```text
city_id
type
cost
duration
query
```

## 11.5 Main Flow

```text
Selected Stop
      ↓
Activities for City
      ↓
Filter
      ↓
Select Activity
      ↓
Assign Date / Time
      ↓
Add to Itinerary
```

---

# 12. Module 09 — Trip Budget & Cost Breakdown

## Source Requirement

The Budget screen must show:

- Total cost.
- Cost by transport.
- Cost by stay.
- Cost by activities.
- Cost by meals.
- Charts.
- Average cost per day.
- Over-budget day alerts.

fileciteturn0file0L101-L106

## Purpose

Help the traveler understand and control estimated trip spending.

---

## 12.1 Frontend Structure

```text
pages/budget/
└── TripBudgetPage

components/
├── BudgetSummary
├── TotalCostCard
├── CategoryBreakdown
├── ExpenseChart
├── DailyCostChart
├── AverageCostCard
└── OverBudgetAlert
```

## 12.2 Backend

```text
BudgetController
BudgetService
ExpenseRepository
```

## 12.3 Database

```text
trips
expenses
trip_activities
```

## 12.4 Budget Categories

```text
TRANSPORT
STAY
ACTIVITY
MEAL
OTHER
```

## 12.5 Outputs

```text
Total Trip Cost
        ↓
Category Breakdown
        ↓
Daily Cost
        ↓
Average Cost / Day
        ↓
Over-Budget Detection
```

---

# 13. Module 10 — Trip Calendar / Timeline

## Source Requirement

The calendar/timeline provides:

- Calendar or vertical timeline.
- Expandable days.
- Drag-to-reorder activities.
- Quick editing.



## Purpose

Provide a chronological view of the user's journey.

---

## 13.1 Frontend Structure

```text
pages/calendar/
└── TripCalendarPage

components/
├── CalendarHeader
├── CalendarGrid
├── Timeline
├── DayColumn
├── ExpandableDay
├── DraggableActivity
└── QuickEditActivity
```

## 13.2 Backend

Primarily:

```text
ItineraryService
```

## 13.3 Database

```text
trip_stops
trip_activities
```

## 13.4 Main Interaction

```text
Activity Drag
 ↓
Update Date/Time/Order
 ↓
Persist
 ↓
Refresh Timeline
```

---

# 14. Module 11 — Shared / Public Itinerary

## Source Requirement

The shared itinerary must support:

- Public URL.
- Itinerary summary.
- Read-only view.
- Copy Trip.
- Social sharing.



## Purpose

Allow users to share completed trip plans with friends or publicly.

---

## 14.1 Frontend Structure

```text
pages/sharing/
└── PublicItineraryPage

components/
├── PublicTripHeader
├── PublicTripSummary
├── PublicStopList
├── PublicActivityList
├── CopyTripButton
└── SocialShareActions
```

## 14.2 Backend

```text
SharingController
SharingService
ShareRepository
```

## 14.3 Database

```text
trip_shares
trips
trip_stops
trip_activities
cities
activities
```

## 14.4 Public Flow

```text
Owner
 ↓
Create Share
 ↓
Public URL
 ↓
Viewer
 ↓
Read-only Itinerary
```

## 14.5 Copy Trip Flow

```text
Public Trip
 ↓
Copy Trip
 ↓
Create New Trip
 ↓
Copy Stops / Activities
 ↓
Assign New Owner
 ↓
My Trips
```

---

# 15. Module 12 — User Profile / Settings

## Source Requirement

The profile/settings page provides:

- First Name.
- Last Name.
- Profile photo.
- Email.
- Phone Number.
- City.
- Country.
- Language preference.
- Delete account.
- Saved destinations.



## Purpose

Manage account data, personal preferences, and saved travel interests.

---

## 15.1 Frontend Structure

```text
pages/profile/
└── ProfileSettingsPage

components/
├── ProfileHeader
├── ProfileForm
├── PhotoUploader
├── EmailField
├── LanguageSelector
├── SavedDestinations
├── DeleteAccountSection
└── SaveChangesButton
```

## 15.2 Backend

```text
ProfileController
ProfileService
UserRepository
PreferencesRepository
SavedDestinationRepository
```

## 15.3 Database

```text
users
user_preferences
saved_destinations
cities
```

## 15.4 Main Flows

```text
Edit Profile
 ↓
Update User
```

```text
Language Change
 ↓
Update Preferences
```

```text
Save Destination
 ↓
saved_destinations
```

```text
Delete Account
 ↓
Account deletion policy
```

---

# 16. Module 13 — Admin / Analytics Dashboard

## Status

**OPTIONAL**

The brief explicitly marks this module as optional. 

## Purpose

Provide administrators with high-level visibility into:

- User trends.
- Trip creation.
- Popular cities.
- Popular activities.
- User engagement.
- User management.

---

## 16.1 Frontend Structure

```text
pages/admin/
└── AdminDashboardPage

components/
├── AnalyticsSummary
├── TripStats
├── PopularCities
├── PopularActivities
├── EngagementStats
└── UserManagement
```

## 16.2 Backend

```text
AdminController
AnalyticsService
AdminAuthorizationMiddleware
```

## 16.3 Database

Can initially use:

```text
users
trips
trip_stops
cities
activities
trip_activities
```

Optional:

```text
user_activity_events
admin_audit_logs
```

---

# 17. Shared Frontend Modules

The pages should reuse a common component/module layer.

```text
components/
├── layout/
│   ├── AppShell
│   ├── Navbar
│   ├── Sidebar
│   └── MobileNavigation
│
├── common/
│   ├── Button
│   ├── Input
│   ├── Modal
│   ├── Dialog
│   ├── Dropdown
│   ├── DatePicker
│   ├── Card
│   ├── Badge
│   ├── EmptyState
│   ├── LoadingState
│   └── ErrorState
│
├── travel/
│   ├── CityCard
│   ├── ActivityCard
│   ├── TripCard
│   └── StopCard
│
└── visualization/
    ├── Calendar
    ├── Timeline
    ├── Chart
    └── ProgressIndicator
```

This avoids creating different versions of the same UI element on every page.

---

# 18. Shared Backend Modules

The backend should expose reusable domain services.

```text
backend/src/modules/

auth/
users/
trips/
itinerary/
cities/
activities/
budget/
sharing/
admin/
```

Supporting infrastructure:

```text
config/
middleware/
validators/
repositories/
utils/
```

---

# 19. Module Dependency Graph

```text
                    AUTH
                     │
                     ▼
                  DASHBOARD
                     │
          ┌──────────┼──────────┐
          ▼          ▼          ▼
       CREATE      MY TRIPS   DISCOVERY
         TRIP                    │
          │               ┌──────┴──────┐
          │               ▼             ▼
          └──────────► ITINERARY ◄── ACTIVITIES
                         │
              ┌──────────┼──────────┐
              ▼          ▼          ▼
           VIEW       BUDGET     CALENDAR
              │          │          │
              └──────────┼──────────┘
                         ▼
                      SHARING
                         │
                         ▼
                    PUBLIC VIEW

PROFILE / SETTINGS
        │
        └── Independent user-management module

ADMIN / ANALYTICS
        │
        └── Separate optional module
```

---

# 20. Module Communication Rules

## Frontend-to-Backend

Each page should communicate through an API service rather than directly calling low-level HTTP logic throughout components.

Recommended:

```text
Page
 ↓
Feature Hook / Action
 ↓
API Client
 ↓
Node.js API
```

Example:

```text
ItineraryBuilderPage
 ↓
useTripItinerary()
 ↓
itineraryApi.getItinerary()
 ↓
GET /api/v1/trips/:tripId/itinerary
```

---

# 21. Module Ownership Rules

Each domain should have one primary owner.

| Domain | Primary Module |
|---|---|
| Login/Signup | Auth |
| User account | User/Profile |
| Trip metadata | Trips |
| Stop ordering | Itinerary |
| Activity assignment | Itinerary |
| Destination catalog | Cities |
| Activity catalog | Activities |
| Cost calculation | Budget |
| Public links | Sharing |
| Analytics | Admin |

This avoids business logic being duplicated across multiple modules.

---

# 22. Trip Module vs Itinerary Module

This distinction is important.

## Trip Module

Owns:

```text
Trip metadata
Trip dates
Description
Cover photo
Owner
Trip lifecycle
```

## Itinerary Module

Owns:

```text
Stops
Stop dates
Stop order
Activity assignments
Activity order
Timeline placement
```

Therefore:

```text
Trip
  = "What trip is this?"

Itinerary
  = "What is the user doing during this trip?"
```

---

# 23. City Module vs Stop Module

These must also remain separate.

## City Module

Represents the global destination catalog.

```text
Paris
Rome
Berlin
```

## Stop Module

Represents the user's use of that city within a specific trip.

```text
Europe Trip
  └── Paris
      June 10–12
```

Therefore:

```text
cities
   ↓ referenced by
trip_stops
```

not:

```text
trip_stops containing duplicated city master data
```

---

# 24. Activity Module vs Trip Activity Module

Same principle.

## Activity Module

Global activity catalog:

```text
Louvre Museum
Cost
Duration
Description
```

## Trip Activity

User's scheduled use of that activity:

```text
Europe Trip
Paris
June 11
10:00 AM
Louvre Museum
```

This separation supports reuse and trip-specific scheduling.

---

# 25. Page-to-Module Matrix

| Page | Frontend Feature | Backend Module | Main Data |
|---|---|---|---|
| Login | `auth` | Auth | users |
| Signup | `auth` | Auth | users |
| Dashboard | `dashboard` | Trips + Cities + Budget | users, trips, cities, expenses |
| Create Trip | `trips` | Trips | trips |
| My Trips | `trips` | Trips | trips, stops |
| Itinerary Builder | `itinerary` | Itinerary + City + Activity | stops, cities, activities |
| Itinerary View | `itinerary` | Itinerary | stops, activities |
| City Search | `cities` | Cities | cities |
| Activity Search | `activities` | Activities | activities |
| Budget | `budget` | Budget | expenses |
| Calendar | `calendar` | Itinerary | stops, activities |
| Public Itinerary | `sharing` | Sharing | shares, trips |
| Profile/Settings | `profile` | Users/Profile | users, preferences |
| Admin | `admin` | Analytics/Admin | aggregated platform data |

---

# 26. Page Navigation Map

Recommended application navigation:

```text
                         LOGIN
                           │
                           ▼
                      DASHBOARD
                           │
             ┌─────────────┼─────────────┐
             │             │             │
             ▼             ▼             ▼
         CREATE TRIP    MY TRIPS     DISCOVER
             │             │             │
             │             ▼             ├── Cities
             │          TRIP VIEW         └── Activities
             │             │
             └──────► ITINERARY BUILDER
                           │
            ┌──────────────┼───────────────┐
            ▼              ▼               ▼
        ITINERARY       BUDGET         CALENDAR
           VIEW
            │
            ▼
        SHARE TRIP
            │
            ▼
     PUBLIC ITINERARY
            │
            ▼
         COPY TRIP
            │
            ▼
        NEW TRIP
```

Profile remains accessible through the application shell:

```text
Dashboard
   │
   └── Profile / Settings
```

Admin is accessible only to authorized administrators.

---

# 27. Module-Level State

Each feature should maintain only the state it owns.

## Auth

```text
authenticated user
session/token state
auth errors
```

## Trips

```text
trip list
trip metadata
trip loading state
```

## Itinerary

```text
selected trip
stops
activities
selected date
drag/reorder state
```

## Discovery

```text
search query
filters
results
selected item
```

## Budget

```text
summary
category totals
daily totals
alerts
```

## Calendar

```text
current date
view mode
expanded days
dragged activity
```

---

# 28. Module-Level Validation

Validation belongs at two levels.

```text
Frontend Validation
        ↓
User Experience
        ↓
Backend Validation
        ↓
Authoritative Rules
```

Examples:

### Create Trip

```text
Name required
Start Date required
End Date required
Start <= End
```

### Add Stop

```text
City required
Dates required
Dates inside trip
```

### Add Activity

```text
Activity required
Date inside stop dates
```

---

# 29. Module-Level Error States

Every major page should handle:

```text
Loading
Empty
Success
Error
Unauthorized
```

Example:

```text
My Trips

Loading
 ↓
Trip Cards

or

No Trips Yet
 ↓
Plan New Trip

or

Error Loading Trips
 ↓
Retry
```

This is especially important for a demo because every required page needs a usable state even before data exists.

---

# 30. Module-Level Loading Strategy

For data-heavy screens:

## Dashboard

Load:

```text
User
Trips
Destinations
Budget highlights
```

## Itinerary Builder

Load:

```text
Trip
Stops
Cities
Activities
```

## Budget

Load:

```text
Trip
Expenses
Activity costs
```

## Calendar

Load:

```text
Stops
Activities
Dates
Ordering
```

The frontend should show skeleton/loading states while these requests are in progress.

---

# 31. Module-Level Authorization

Authorization should be enforced by the backend, not only hidden in React.

### Normal user

Can:

```text
Create own trips
View own trips
Edit own trips
Delete own trips
Edit own itinerary
Share own trips
Manage own profile
```

### Public viewer

Can:

```text
View shared itinerary
Copy shared itinerary
```

but cannot edit the original trip.

### Admin

Can access optional administrative functionality.

Detailed role permissions will be formalized in `06_USER_ROLES.md`.

---

# 32. Core Modules vs Support Modules

## Core Business Modules

```text
Auth
Trips
Itinerary
Cities
Activities
Budget
Sharing
```

These directly create the hackathon's main product experience.

## Supporting Modules

```text
Dashboard
Profile
Calendar
```

These organize and present the core functionality.

## Optional Module

```text
Admin / Analytics
```

The Admin module is explicitly optional in the source brief. 

---

# 33. Recommended Implementation Order

For the hackathon, build in this order:

```text
1. Authentication
        ↓
2. Database foundation
        ↓
3. Trips
        ↓
4. Itinerary / Stops
        ↓
5. Cities
        ↓
6. Activities
        ↓
7. Itinerary View
        ↓
8. Budget
        ↓
9. Calendar
        ↓
10. Sharing
        ↓
11. Profile
        ↓
12. Dashboard polish
        ↓
13. Admin (Optional)
```

This order follows the dependency structure of the product instead of building screens independently.

---

# 34. Recommended Demo Order

For judging/demo purposes:

```text
Login
 ↓
Dashboard
 ↓
Create Trip
 ↓
Add 2–3 Cities
 ↓
Assign Dates
 ↓
Add Activities
 ↓
Reorder
 ↓
Show Itinerary
 ↓
Show Budget
 ↓
Show Calendar
 ↓
Share Public Itinerary
 ↓
Open Public Link
 ↓
Copy Trip
```

This demonstrates the largest number of requirements in a continuous workflow.

---

# 35. Definition of Done — Page Level

A page should be considered complete only when:

- [ ] UI is implemented.
- [ ] Loading state exists.
- [ ] Empty state exists where applicable.
- [ ] Error state exists.
- [ ] API integration works.
- [ ] Data is persisted where required.
- [ ] Authorization is enforced on the backend.
- [ ] Navigation to/from the page is connected.
- [ ] Mobile layout works.
- [ ] The page participates in the complete user journey.

---

# 36. Final Module Relationship

The final product should behave as one connected system:

```text
                 AUTHENTICATION
                        │
                        ▼
                    DASHBOARD
                        │
                        ▼
                    TRIP MODULE
                        │
                        ▼
                ITINERARY MODULE
                 │      │      │
                 │      │      └──────► CALENDAR
                 │      │
                 │      └─────────────► BUDGET
                 │
        ┌────────┴────────┐
        ▼                 ▼
   CITY MODULE       ACTIVITY MODULE
        │                 │
        └────────┬────────┘
                 ▼
             ITINERARY
                 │
                 ▼
              SHARING
                 │
                 ▼
         PUBLIC ITINERARY
                 │
                 ▼
              COPY TRIP

PROFILE / SETTINGS
        │
        └── User-level management

ADMIN / ANALYTICS
        │
        └── Optional platform-level management
```

---

# 37. Source Traceability

The page/module breakdown is based on the 13 screen descriptions in the supplied GlobeTrotter brief:

- **Login / Signup:** Page 2.
- **Dashboard / Home:** Pages 2–3.
- **Create Trip:** Page 3.
- **My Trips:** Page 3.
- **Itinerary Builder:** Page 3.
- **Itinerary View:** Page 4.
- **City Search:** Page 4.
- **Activity Search:** Page 4.
- **Trip Budget & Cost Breakdown:** Page 5.
- **Trip Calendar / Timeline:** Page 5. 
- **Shared/Public Itinerary:** Page 5. 
- **User Profile / Settings:** Pages 5–6. 
- **Admin / Analytics:** Page 6 and explicitly optional. 

---

# 38. Final Module Principle

Do not build the GlobeTrotter application as **13 disconnected pages**.

Build it around a connected core:

```text
USER
 ↓
TRIP
 ↓
STOPS
 ↓
ACTIVITIES
 ↓
ITINERARY
 ↓
BUDGET
 ↓
CALENDAR
 ↓
SHARING
```

The pages are different views and interaction surfaces over the same underlying travel-planning data.

That approach keeps the React application, Node.js backend modules, and PostgreSQL schema aligned and ensures the complete hackathon workflow works as one product.

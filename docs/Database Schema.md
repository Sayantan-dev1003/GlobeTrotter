# GlobeTrotter — Database Schema

## 1. Document Purpose

This document defines the proposed relational database schema for GlobeTrotter using:

- **Database:** PostgreSQL
- **Hosting:** Neon

The schema is derived from the hackathon brief's required data model and the previously defined application architecture.

The brief explicitly requires relational storage for complex travel data such as:

- User-specific itineraries.
- Stops.
- Activities.
- Estimated expenses.

It also requires functionality around trips, cities, activity discovery, budgeting, sharing, profile/settings, and optional administration. 

> **Important:** The hackathon brief does not provide exact table names, columns, primary keys, or foreign keys. Therefore, the schema below is the proposed implementation design needed to satisfy the stated requirements. Any design decisions beyond the brief are explicitly treated as architecture/database recommendations.

---

# 2. Database Design Goals

The database should:

1. Preserve strong relationships between users, trips, stops, cities, and activities.
2. Support multi-city itineraries.
3. Preserve stop and activity ordering.
4. Store dates and durations.
5. Support estimated travel expenses.
6. Support trip-level and daily budget calculations.
7. Support public itinerary sharing.
8. Support copying a public trip into another user's account.
9. Support saved destinations and user preferences.
10. Support optional analytics/admin features.
11. Enforce ownership and relational integrity at the database level where practical.
12. Avoid storing duplicate copies of the same city/activity master data.

---

# 3. Core Domain Model

The recommended core relationship is:

```text
USER
 │
 ├───────────────< TRIPS
 │                    │
 │                    ├──────────────< TRIP_STOPS >────────────── CITY
 │                    │                         │
 │                    │                         └──< TRIP_ACTIVITIES >── ACTIVITY
 │                    │
 │                    ├──────────────< EXPENSES
 │                    │
 │                    └──────────────< TRIP_SHARES
 │
 ├───────────────< SAVED_DESTINATIONS >──────── CITY
 │
 └─────────────── USER_PREFERENCES
```

This structure supports the brief's required flow:

```text
User
 → Create Trip
 → Add Cities/Stops
 → Add Activities
 → Calculate/View Budget
 → Visualize Itinerary
 → Share Itinerary
```

---

# 4. Tables Overview

## Required Core Tables

| Table | Purpose |
|---|---|
| `users` | Application users and authentication-related identity |
| `user_preferences` | User language/preferences |
| `cities` | Destination/city master data |
| `activities` | Activity master data |
| `trips` | User-created trips |
| `trip_stops` | Ordered cities/stops within a trip |
| `trip_activities` | Activities assigned to a specific trip stop |
| `expenses` | Estimated trip/daily/category costs |
| `trip_shares` | Public sharing records/URLs |
| `saved_destinations` | User-saved cities |

## Optional Tables

| Table | Purpose |
|---|---|
| `admin_audit_logs` | Optional administrative action logging |
| `user_activity_events` | Optional analytics/engagement event tracking |

---

# 5. Design Choice: Master Data vs Trip Data

A critical database decision is to separate **master/reference data** from **trip-specific data**.

### Master data

```text
cities
activities
```

These describe destinations and activities available in the platform.

### Trip-specific data

```text
trips
trip_stops
trip_activities
expenses
trip_shares
```

This prevents copying all city/activity information into every trip.

Example:

```text
cities
  └── Paris

trips
  └── Europe Summer Trip

trip_stops
  └── Europe Summer Trip → Paris

activities
  └── Eiffel Tower Visit

trip_activities
  └── Europe Summer Trip → Paris → Eiffel Tower Visit
```

---

# 6. `users`

## Purpose

Stores the application user identity.

The brief requires account creation/login and user-specific travel planning.

### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | PK | Unique user identifier |
| `first_name` | `VARCHAR(60)` | NOT NULL | User first name |
| `last_name` | `VARCHAR(60)` | NOT NULL | User last name |
| `phone_number` | `VARCHAR(20)` | NULL | User phone number |
| `city` | `VARCHAR(100)` | NULL | User city |
| `country` | `VARCHAR(100)` | NULL | User country |
| `email` | `VARCHAR(255)` | NOT NULL, UNIQUE | Login/contact email |
| `password_hash` | `TEXT` | NULL/NOT NULL depending on auth approach | Hashed password |
| `profile_photo_url` | `TEXT` | NULL | Profile image |
| `role` | `VARCHAR(20)` | NOT NULL, DEFAULT `USER` | Application role |
| `is_active` | `BOOLEAN` | NOT NULL, DEFAULT `TRUE` | Account status |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Account creation time |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last update |

### Notes

The exact authentication provider/mechanism is not specified in the brief. Therefore, `password_hash` is appropriate only if authentication is implemented by the application itself.

If a managed auth provider is used, the identity design should be adjusted rather than storing unnecessary credentials.

---

# 7. `user_preferences`

## Purpose

Stores user-specific preferences.

The profile/settings requirements include language preference and saved destinations, along with profile management. 

### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `user_id` | `UUID` | PK, FK → `users.id` | One-to-one user relation |
| `language_code` | `VARCHAR(10)` | DEFAULT `en` | Preferred language |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation time |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last update |

### Relationship

```text
users 1 ───── 1 user_preferences
```

---

# 8. `cities`

## Purpose

Stores searchable destination/city master data.

The brief requires city search with:

- Country.
- Cost index.
- Popularity.
- Country/region filtering.
- Add to Trip.

fileciteturn0file0L83-L88

### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | PK | City identifier |
| `name` | `VARCHAR(150)` | NOT NULL | City name |
| `country_name` | `VARCHAR(150)` | NOT NULL | Country |
| `country_code` | `VARCHAR(10)` | NULL | Country code |
| `region_name` | `VARCHAR(150)` | NULL | Region |
| `description` | `TEXT` | NULL | Destination description |
| `image_url` | `TEXT` | NULL | City image |
| `cost_index` | `NUMERIC(6,2)` | NULL | Relative destination cost |
| `popularity_score` | `NUMERIC(8,2)` | NULL | Search/ranking score |
| `latitude` | `NUMERIC(9,6)` | NULL | Geographic coordinate |
| `longitude` | `NUMERIC(9,6)` | NULL | Geographic coordinate |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation time |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last update |

### Recommended indexes

```text
INDEX cities_name_idx
INDEX cities_country_idx
INDEX cities_region_idx
INDEX cities_cost_index_idx
INDEX cities_popularity_idx
```

### Search recommendation

For a hackathon-scale dataset, normal indexed text search may be sufficient initially.

If city search becomes large, PostgreSQL full-text/trigram search can be added later.

---

# 9. `activities`

## Purpose

Stores activity master data.

The brief requires activity discovery and filtering by:

- Type.
- Cost.
- Duration.

It also mentions descriptions and images.

### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | PK | Activity identifier |
| `city_id` | `UUID` | FK → `cities.id` | Activity destination |
| `name` | `VARCHAR(200)` | NOT NULL | Activity name |
| `type` | `VARCHAR(80)` | NOT NULL | Activity category |
| `description` | `TEXT` | NULL | Activity description |
| `image_url` | `TEXT` | NULL | Activity image |
| `estimated_cost` | `NUMERIC(12,2)` | NULL | Estimated cost |
| `currency_code` | `CHAR(3)` | NULL | Cost currency |
| `duration_minutes` | `INTEGER` | NULL | Expected duration |
| `popularity_score` | `NUMERIC(8,2)` | NULL | Optional ranking score |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation time |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last update |

### Relationship

```text
cities 1 ─────< activities
```

### Recommended indexes

```text
INDEX activities_city_idx
INDEX activities_type_idx
INDEX activities_cost_idx
INDEX activities_duration_idx
INDEX activities_popularity_idx
```

---

# 10. `trips`

## Purpose

Represents a user's travel plan.

The Create Trip screen requires:

- Trip name.
- Start date.
- End date.
- Description.
- Optional cover photo.

The My Trips screen requires summary access and edit/view/delete operations. 

### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | PK | Trip identifier |
| `user_id` | `UUID` | NOT NULL, FK → `users.id` | Owner |
| `name` | `VARCHAR(200)` | NOT NULL | Trip name |
| `description` | `TEXT` | NULL | Trip description |
| `start_date` | `DATE` | NOT NULL | Trip start |
| `end_date` | `DATE` | NOT NULL | Trip end |
| `cover_photo_url` | `TEXT` | NULL | Optional cover image |
| `budget_limit` | `NUMERIC(12,2)` | NULL | Optional planned budget |
| `budget_currency` | `CHAR(3)` | NULL | Trip budget currency |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation time |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last modification |
| `deleted_at` | `TIMESTAMPTZ` | NULL | Optional soft-delete timestamp |

### Relationships

```text
users 1 ─────< trips
```

### Recommended indexes

```text
INDEX trips_user_idx
INDEX trips_user_dates_idx
INDEX trips_start_date_idx
```

---

# 11. `trip_stops`

## Purpose

Represents a city/destination stop inside a trip.

The Itinerary Builder requires users to:

- Add stops.
- Select cities.
- Assign travel dates.
- Define durations.
- Reorder cities.

fileciteturn0file0L68-L75

### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | PK | Stop identifier |
| `trip_id` | `UUID` | NOT NULL, FK → `trips.id` | Parent trip |
| `city_id` | `UUID` | NOT NULL, FK → `cities.id` | Destination |
| `stop_order` | `INTEGER` | NOT NULL | Position in trip |
| `start_date` | `DATE` | NOT NULL | Stop start |
| `end_date` | `DATE` | NOT NULL | Stop end |
| `notes` | `TEXT` | NULL | User notes |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation time |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last update |

### Relationship

```text
trips 1 ─────< trip_stops >───── 1 cities
```

### Critical constraint

```text
UNIQUE (trip_id, stop_order)
```

This prevents two stops from occupying the same position within a trip.

### Additional rules

The backend should ensure:

```text
trip.start_date ≤ stop.start_date
stop.end_date ≤ trip.end_date
stop.start_date ≤ stop.end_date
```

These are logical business rules derived from the trip/stop date requirements rather than explicit SQL definitions in the source.

---

# 12. `trip_activities`

## Purpose

Associates an activity with a specific trip stop and stores itinerary-specific scheduling information.

This table is important because the same master activity may be used in many different trips.

### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | PK | Trip-activity assignment ID |
| `stop_id` | `UUID` | NOT NULL, FK → `trip_stops.id` | Parent stop |
| `activity_id` | `UUID` | NOT NULL, FK → `activities.id` | Selected activity |
| `activity_date` | `DATE` | NOT NULL | Scheduled day |
| `start_time` | `TIME` | NULL | Start time |
| `end_time` | `TIME` | NULL | End time |
| `activity_order` | `INTEGER` | NOT NULL | Daily/stop ordering |
| `estimated_cost` | `NUMERIC(12,2)` | NULL | Trip-specific estimated cost |
| `currency_code` | `CHAR(3)` | NULL | Cost currency |
| `notes` | `TEXT` | NULL | User-specific notes |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation time |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last update |

### Why store `estimated_cost` here if `activities` already has cost?

Because an activity's master estimated cost and the cost used in a specific itinerary may differ.

Example:

```text
Master Activity:
Eiffel Tower
Estimated cost = €30

Trip-specific estimate:
Eiffel Tower
Estimated cost = €35
```

This allows the user/trip to override the estimate without changing the master activity.

### Recommended constraints

```text
UNIQUE (stop_id, activity_date, activity_order)
```

This supports ordered activities per day.

---

# 13. `expenses`

## Purpose

Stores trip-related estimated expenses used for budget calculations.

The brief requires cost breakdown by:

- Transport.
- Stay.
- Activities.
- Meals.

It also requires average daily cost and over-budget alerts.

### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | PK | Expense ID |
| `trip_id` | `UUID` | NOT NULL, FK → `trips.id` | Parent trip |
| `stop_id` | `UUID` | NULL, FK → `trip_stops.id` | Optional destination context |
| `expense_date` | `DATE` | NULL | Optional daily date |
| `category` | `VARCHAR(30)` | NOT NULL | Expense category |
| `description` | `VARCHAR(255)` | NULL | Expense description |
| `amount` | `NUMERIC(12,2)` | NOT NULL | Estimated amount |
| `currency_code` | `CHAR(3)` | NOT NULL | Currency |
| `source` | `VARCHAR(30)` | NULL | Manual/system/activity estimate |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation time |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last update |

### Recommended category values

```text
TRANSPORT
STAY
ACTIVITY
MEAL
OTHER
```

`OTHER` is an implementation extension so the database can accommodate valid costs not covered by the four mandatory categories.

### Example

```text
trip_id = T1
expense_date = 2026-08-25
category = TRANSPORT
amount = 120.00
currency = EUR
```

---

# 14. Why `expenses` Is Separate from `trip_activities`

They represent different concepts.

### `trip_activities`

Represents:

> “This activity is part of this itinerary.”

### `expenses`

Represents:

> “This trip has this estimated financial cost.”

This allows:

```text
Activity:
  Museum Visit → €20

Additional Trip Expense:
  Local Transport → €15

Accommodation:
  Hotel → €180
```

without forcing every financial item to be represented as an activity.

---

# 15. `trip_shares`

## Purpose

Stores public-sharing information for a trip.

The brief requires:

- Public URL.
- Read-only shared itinerary.
- Itinerary summary.
- Copy Trip.
- Social media sharing.



### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | PK | Share record ID |
| `trip_id` | `UUID` | NOT NULL, FK → `trips.id` | Shared trip |
| `share_token` | `VARCHAR(128)` | NOT NULL, UNIQUE | Public identifier |
| `is_active` | `BOOLEAN` | NOT NULL, DEFAULT `TRUE` | Share status |
| `created_by` | `UUID` | NOT NULL, FK → `users.id` | Creator |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation time |
| `expires_at` | `TIMESTAMPTZ` | NULL | Optional expiration |

### Recommended index

```text
UNIQUE INDEX trip_shares_token_idx
```

### Access model

```text
Authenticated Owner
    ↓
Create Share
    ↓
trip_shares
    ↓
Public Token
    ↓
Read-only itinerary
```

---

# 16. `saved_destinations`

## Purpose

Stores cities saved by users for later discovery/planning.

The Profile/Settings screen explicitly includes a saved destinations list. 

### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `user_id` | `UUID` | PK/FK | User |
| `city_id` | `UUID` | PK/FK | Saved city |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Save time |

### Composite primary key

```text
PRIMARY KEY (user_id, city_id)
```

This prevents duplicate saved destinations.

Relationship:

```text
users 1 ─────< saved_destinations >───── 1 cities
```

---

# 17. Optional `admin_audit_logs`

This table is optional and should only be added if the team implements meaningful admin functionality.

The brief describes an optional admin interface with user management and platform analytics. 

### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | PK | Log ID |
| `admin_user_id` | `UUID` | FK → `users.id` | Admin |
| `action` | `VARCHAR(100)` | NOT NULL | Action |
| `target_type` | `VARCHAR(50)` | NULL | Target entity |
| `target_id` | `UUID` | NULL | Target record |
| `metadata` | `JSONB` | NULL | Additional context |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Event time |

This is an engineering recommendation, not an explicit requirement from the brief.

---

# 18. Optional `user_activity_events`

For the optional analytics dashboard, aggregate usage data can be generated directly from transactional tables. A dedicated event table is optional.

### Proposed schema

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `BIGSERIAL` | PK | Event ID |
| `user_id` | `UUID` | FK | User |
| `event_type` | `VARCHAR(100)` | NOT NULL | Event name |
| `entity_type` | `VARCHAR(50)` | NULL | Related entity |
| `entity_id` | `UUID` | NULL | Related entity |
| `metadata` | `JSONB` | NULL | Event context |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Timestamp |

Examples:

```text
TRIP_CREATED
CITY_ADDED
ACTIVITY_ADDED
TRIP_SHARED
TRIP_COPIED
```

This table is **optional**, not required by the hackathon specification.

---

# 19. Complete ER Diagram

```mermaid
erDiagram

    USERS {
        uuid id PK
        varchar name
        varchar email UK
        text password_hash
        text profile_photo_url
        varchar role
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    USER_PREFERENCES {
        uuid user_id PK,FK
        varchar language_code
        timestamptz created_at
        timestamptz updated_at
    }

    CITIES {
        uuid id PK
        varchar name
        varchar country_name
        varchar country_code
        varchar region_name
        text description
        text image_url
        numeric cost_index
        numeric popularity_score
        numeric latitude
        numeric longitude
        timestamptz created_at
        timestamptz updated_at
    }

    ACTIVITIES {
        uuid id PK
        uuid city_id FK
        varchar name
        varchar type
        text description
        text image_url
        numeric estimated_cost
        char currency_code
        int duration_minutes
        numeric popularity_score
        timestamptz created_at
        timestamptz updated_at
    }

    TRIPS {
        uuid id PK
        uuid user_id FK
        varchar name
        text description
        date start_date
        date end_date
        text cover_photo_url
        numeric budget_limit
        char budget_currency
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    TRIP_STOPS {
        uuid id PK
        uuid trip_id FK
        uuid city_id FK
        int stop_order
        date start_date
        date end_date
        text notes
        timestamptz created_at
        timestamptz updated_at
    }

    TRIP_ACTIVITIES {
        uuid id PK
        uuid stop_id FK
        uuid activity_id FK
        date activity_date
        time start_time
        time end_time
        int activity_order
        numeric estimated_cost
        char currency_code
        text notes
        timestamptz created_at
        timestamptz updated_at
    }

    EXPENSES {
        uuid id PK
        uuid trip_id FK
        uuid stop_id FK
        date expense_date
        varchar category
        varchar description
        numeric amount
        char currency_code
        varchar source
        timestamptz created_at
        timestamptz updated_at
    }

    TRIP_SHARES {
        uuid id PK
        uuid trip_id FK
        varchar share_token UK
        boolean is_active
        uuid created_by FK
        timestamptz created_at
        timestamptz expires_at
    }

    SAVED_DESTINATIONS {
        uuid user_id PK,FK
        uuid city_id PK,FK
        timestamptz created_at
    }

    USERS ||--|| USER_PREFERENCES : has
    USERS ||--o{ TRIPS : owns
    USERS ||--o{ SAVED_DESTINATIONS : saves
    CITIES ||--o{ SAVED_DESTINATIONS : saved_as

    CITIES ||--o{ ACTIVITIES : contains

    TRIPS ||--o{ TRIP_STOPS : contains
    CITIES ||--o{ TRIP_STOPS : destination

    TRIP_STOPS ||--o{ TRIP_ACTIVITIES : schedules
    ACTIVITIES ||--o{ TRIP_ACTIVITIES : selected_as

    TRIPS ||--o{ EXPENSES : contains
    TRIP_STOPS ||--o{ EXPENSES : contextualizes

    TRIPS ||--o{ TRIP_SHARES : shared_by
    USERS ||--o{ TRIP_SHARES : creates
```

---

# 20. Relationship Explanation

## User → Trips

```text
users 1 : N trips
```

One user can create multiple trips.

---

## Trip → Stops

```text
trips 1 : N trip_stops
```

One trip can contain multiple destination stops.

---

## Stop → City

```text
trip_stops N : 1 cities
```

Each stop represents one city.

The same city may appear in many users' trips.

---

## City → Activities

```text
cities 1 : N activities
```

A city can have many discoverable activities.

---

## Stop → Trip Activities

```text
trip_stops 1 : N trip_activities
```

A stop can contain multiple scheduled activities.

---

## Activity → Trip Activities

```text
activities 1 : N trip_activities
```

An activity can be selected in many different trips.

---

## Trip → Expenses

```text
trips 1 : N expenses
```

A trip can have multiple estimated expenses.

---

## Trip → Shares

```text
trips 1 : N trip_shares
```

A trip can have one or more share records if the team wants to support link rotation/revocation.

---

# 21. Foreign Key Strategy

Recommended foreign keys:

```text
user_preferences.user_id
        → users.id

trips.user_id
        → users.id

activities.city_id
        → cities.id

trip_stops.trip_id
        → trips.id

trip_stops.city_id
        → cities.id

trip_activities.stop_id
        → trip_stops.id

trip_activities.activity_id
        → activities.id

expenses.trip_id
        → trips.id

expenses.stop_id
        → trip_stops.id

trip_shares.trip_id
        → trips.id

trip_shares.created_by
        → users.id

saved_destinations.user_id
        → users.id

saved_destinations.city_id
        → cities.id
```

---

# 22. Delete / Cascade Strategy

Cascade behavior must be designed carefully because trips contain multiple dependent records.

## Recommended

### Delete User

Prefer an application-level account deletion policy rather than blindly cascading everything.

Reason:

- Public shares may need special handling.
- Analytics may need anonymization.
- User data may have retention requirements.

The brief requires account deletion but does not specify its exact retention semantics. 

### Delete Trip

Recommended:

```text
Trip
 ├── Trip Stops
 │    └── Trip Activities
 ├── Expenses
 └── Trip Shares
```

These can logically be deleted together.

### Delete City

Do not casually delete a city referenced by historical trips.

Better options:

- Soft delete/archive the city.
- Keep historical references valid.

### Delete Activity

Similarly, avoid breaking historical trip itineraries.

Prefer:

```text
activities.is_active = false
```

or an equivalent archival mechanism.

---

# 23. Timestamp Strategy

Use:

```text
TIMESTAMPTZ
```

for application event timestamps.

Recommended fields:

```text
created_at
updated_at
deleted_at
expires_at
```

Trip travel dates and activity dates should use:

```text
DATE
```

because they represent calendar days rather than moments in global time.

Activity start/end should use:

```text
TIME
```

when the application only needs local itinerary timing.

---

# 24. Currency Strategy

Because GlobeTrotter is intended for international travel, monetary values should not be stored as floating-point values.

Use:

```text
NUMERIC(12,2)
```

instead of:

```text
FLOAT
REAL
DOUBLE PRECISION
```

Each monetary record should also carry its currency.

Example:

```text
amount = 1250.00
currency_code = "USD"
```

This keeps the schema compatible with international travel data.

The brief requires estimated expenses and category-wise cost breakdowns, but it does not specify a currency-conversion system. Therefore, currency conversion is outside the mandatory schema unless the team explicitly adds it.

---

# 25. Budget Calculation Model

The budget can be derived from `expenses` plus trip/activity-specific estimates.

Conceptually:

```text
TRIP
 │
 ├── expenses
 │      ├── TRANSPORT
 │      ├── STAY
 │      ├── ACTIVITY
 │      └── MEAL
 │
 └── trip_activities
        └── estimated_cost
```

The Budget Service can produce:

```text
Total Trip Cost
Category Totals
Daily Totals
Average Cost / Day
Over-Budget Days
```

The budget screen in the brief specifically requires those outputs.

---

# 26. Daily Budget Query Concept

The application can group expense records by date:

```text
expense_date
    ↓
GROUP BY date
    ↓
daily_total
```

Then compare:

```text
daily_total > allowed_daily_budget
```

to identify over-budget days.

The exact budget-threshold policy is not specified by the brief, so the application may define whether the comparison uses:

- Trip budget / trip duration.
- A user-defined daily budget.
- Another business rule.

---

# 27. Itinerary Ordering

Two explicit ordering systems are needed.

## Stop Order

```text
trip_stops.stop_order
```

Example:

```text
1 → Paris
2 → Rome
3 → Berlin
```

## Activity Order

```text
trip_activities.activity_order
```

Example:

```text
08:00 → Breakfast
10:00 → Museum
14:00 → City Tour
19:00 → Dinner
```

This directly supports the brief's requirement to reorder cities and drag-to-reorder activities. 

---

# 28. Date Validation Rules

Recommended business constraints:

### Trip

```text
start_date <= end_date
```

### Stop

```text
stop.start_date <= stop.end_date
```

### Stop inside trip

```text
trip.start_date <= stop.start_date
stop.end_date <= trip.end_date
```

### Activity inside stop

```text
stop.start_date <= activity_date
activity_date <= stop.end_date
```

These are logical rules required for a coherent day-wise itinerary.

---

# 29. Uniqueness Rules

Recommended uniqueness constraints:

```text
users.email
```

must be unique.

```text
trip_shares.share_token
```

must be unique.

```text
saved_destinations(user_id, city_id)
```

must be unique.

```text
trip_stops(trip_id, stop_order)
```

must be unique.

```text
trip_activities(stop_id, activity_date, activity_order)
```

should be unique.

These constraints protect the relational model from accidental duplicates.

---

# 30. Recommended Indexes

## Users

```text
UNIQUE INDEX users_email_idx ON users(email)
```

## Trips

```text
INDEX trips_user_idx ON trips(user_id)
INDEX trips_dates_idx ON trips(user_id, start_date, end_date)
```

## Cities

```text
INDEX cities_name_idx ON cities(name)
INDEX cities_country_idx ON cities(country_name)
INDEX cities_region_idx ON cities(region_name)
INDEX cities_cost_idx ON cities(cost_index)
INDEX cities_popularity_idx ON cities(popularity_score)
```

## Activities

```text
INDEX activities_city_idx ON activities(city_id)
INDEX activities_type_idx ON activities(type)
INDEX activities_cost_idx ON activities(estimated_cost)
INDEX activities_duration_idx ON activities(duration_minutes)
```

## Stops

```text
INDEX trip_stops_trip_idx ON trip_stops(trip_id)
INDEX trip_stops_city_idx ON trip_stops(city_id)
INDEX trip_stops_dates_idx ON trip_stops(trip_id, start_date, end_date)
```

## Trip Activities

```text
INDEX trip_activities_stop_idx ON trip_activities(stop_id)
INDEX trip_activities_date_idx ON trip_activities(activity_date)
```

## Expenses

```text
INDEX expenses_trip_idx ON expenses(trip_id)
INDEX expenses_trip_date_idx ON expenses(trip_id, expense_date)
INDEX expenses_category_idx ON expenses(category)
```

## Shares

```text
UNIQUE INDEX trip_shares_token_idx ON trip_shares(share_token)
INDEX trip_shares_trip_idx ON trip_shares(trip_id)
```

---

# 31. Normalization Considerations

The proposed schema is primarily normalized around the major domain entities.

For example, do not store:

```text
trip.city1
trip.city2
trip.city3
```

Instead:

```text
trips
  ↓
trip_stops
  ↓
cities
```

Similarly, do not store:

```text
trip.activity1
trip.activity2
trip.activity3
```

Use:

```text
trip_stops
  ↓
trip_activities
  ↓
activities
```

This allows an arbitrary number of cities and activities without altering the table structure.

---

# 32. Avoiding Data Duplication

### Incorrect

```text
Trip
 ├── Paris name
 ├── Paris country
 ├── Paris cost index
 └── Paris popularity
```

### Better

```text
cities
 └── Paris

trip_stops
 └── references Paris
```

The exception is **trip-specific information**, which should be stored on the relationship/entity that owns it.

Examples:

```text
trip_stops.start_date
trip_stops.end_date
trip_stops.stop_order

trip_activities.activity_date
trip_activities.start_time
trip_activities.estimated_cost
```

This is important because the same city/activity can participate differently in different trips.

---

# 33. Public Sharing Data Isolation

A public share must not expose private account information unnecessarily.

Public itinerary responses should be assembled from:

```text
trips
trip_stops
cities
trip_activities
activities
```

but should not automatically expose:

```text
users.email
users.password_hash
user_preferences
private account data
```

Recommended architecture:

```text
Public Share Token
      ↓
Sharing Service
      ↓
Public-safe DTO
      ↓
React Public Itinerary
```

---

# 34. Copy Trip Data Model

When a user copies a shared trip:

### Original

```text
TRIP A
owner = User A
```

### New

```text
TRIP B
owner = User B
```

The new trip should receive new primary keys for:

```text
trips
trip_stops
trip_activities
```

But it can continue referencing the same master records:

```text
cities
activities
```

Conceptually:

```text
User A
  │
  ▼
Trip A
  ├── Stop A1 → Paris
  └── Activity A1 → Museum

             COPY

User B
  │
  ▼
Trip B
  ├── Stop B1 → Paris
  └── Activity B1 → Museum
```

This is both normalized and ownership-safe.

---

# 35. Optional Analytics Strategy

The optional admin dashboard requires:

- Trips created.
- Top cities.
- Top activities.
- User engagement.
- User management.



For a hackathon, these analytics can initially be derived directly from transactional data.

Example:

```text
COUNT(trips)
COUNT(trip_stops)
GROUP BY city
COUNT(trip_activities)
GROUP BY activity
```

A dedicated event table should only be introduced if engagement analytics require events that cannot be reliably derived from the transactional schema.

---

# 36. Proposed PostgreSQL DDL Skeleton

The following is a structural skeleton rather than the final production migration.

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(60) NOT NULL,
    last_name VARCHAR(60) NOT NULL,
    phone_number VARCHAR(20),
    city VARCHAR(100),
    country VARCHAR(100),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT,
    profile_photo_url TEXT,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_preferences (
    user_id UUID PRIMARY KEY REFERENCES users(id),
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE cities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    country_name VARCHAR(150) NOT NULL,
    country_code VARCHAR(10),
    region_name VARCHAR(150),
    description TEXT,
    image_url TEXT,
    cost_index NUMERIC(6,2),
    popularity_score NUMERIC(8,2),
    latitude NUMERIC(9,6),
    longitude NUMERIC(9,6),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    city_id UUID NOT NULL REFERENCES cities(id),
    name VARCHAR(200) NOT NULL,
    type VARCHAR(80) NOT NULL,
    description TEXT,
    image_url TEXT,
    estimated_cost NUMERIC(12,2),
    currency_code CHAR(3),
    duration_minutes INTEGER,
    popularity_score NUMERIC(8,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    cover_photo_url TEXT,
    budget_limit NUMERIC(12,2),
    budget_currency CHAR(3),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE trip_stops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    city_id UUID NOT NULL REFERENCES cities(id),
    stop_order INTEGER NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (trip_id, stop_order)
);

CREATE TABLE trip_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stop_id UUID NOT NULL REFERENCES trip_stops(id) ON DELETE CASCADE,
    activity_id UUID NOT NULL REFERENCES activities(id),
    activity_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    activity_order INTEGER NOT NULL,
    estimated_cost NUMERIC(12,2),
    currency_code CHAR(3),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (stop_id, activity_date, activity_order)
);

CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    stop_id UUID REFERENCES trip_stops(id) ON DELETE SET NULL,
    expense_date DATE,
    category VARCHAR(30) NOT NULL,
    description VARCHAR(255),
    amount NUMERIC(12,2) NOT NULL,
    currency_code CHAR(3) NOT NULL,
    source VARCHAR(30),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE trip_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    share_token VARCHAR(128) NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ
);

CREATE TABLE saved_destinations (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    city_id UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, city_id)
);
```

---

# 37. Important DDL Validation Caveat

The SQL skeleton above does **not** encode every business rule.

For example, PostgreSQL cannot enforce the complete rule:

```text
trip.start_date ≤ stop.start_date
stop.end_date ≤ trip.end_date
```

using a simple foreign key.

That should be enforced through:

```text
Node.js business logic
+
database transaction
```

and optionally stronger PostgreSQL constraints/triggers if required.

---

# 38. Transaction Boundaries

The following operations should preferably use database transactions.

## Create trip

```text
Create Trip
   ↓
Create initial stop(s), if supported
   ↓
Commit
```

## Reorder stops

```text
Read current ordering
   ↓
Update ordering
   ↓
Validate uniqueness
   ↓
Commit
```

## Copy trip

```text
Create new trip
   ↓
Copy stops
   ↓
Copy trip activities
   ↓
Copy relevant expenses
   ↓
Commit
```

If any step fails:

```text
ROLLBACK
```

so the database does not end up with a partially copied trip.

---

# 39. Database Responsibilities vs Backend Responsibilities

## PostgreSQL should handle

- Primary keys.
- Foreign keys.
- Unique constraints.
- Basic nullability.
- Numeric types.
- Referential integrity.
- Indexing.
- Transactional consistency.

## Node.js should handle

- User authorization.
- Trip ownership.
- Date business rules.
- Budget calculation.
- Copy-trip behavior.
- Share permissions.
- Search/filter logic.
- API-level validation.
- Domain-specific workflows.

This separation keeps the database reliable without moving the entire application's business logic into SQL.

---

# 40. Schema-to-Requirement Mapping

| Requirement | Main Tables |
|---|---|
| Authentication | `users` |
| User profile | `users`, `user_preferences` |
| Dashboard | `users`, `trips`, `cities`, `expenses` |
| Create Trip | `trips` |
| My Trips | `trips`, `trip_stops` |
| Multi-city itinerary | `trips`, `trip_stops`, `cities` |
| City search | `cities` |
| Activity search | `activities`, `cities` |
| Assign activity | `trip_activities` |
| Day-wise itinerary | `trip_stops`, `trip_activities` |
| Calendar/timeline | `trip_stops`, `trip_activities` |
| Budget | `expenses`, `trips`, `trip_activities` |
| Cost breakdown | `expenses` |
| Public sharing | `trip_shares` |
| Copy Trip | `trips`, `trip_stops`, `trip_activities`, `expenses` |
| Saved destinations | `saved_destinations` |
| Admin analytics | transactional tables + optional analytics tables |

---

# 41. Minimum Database Required for the Hackathon

If implementation time is limited, the **minimum reliable schema** is:

```text
users
cities
activities
trips
trip_stops
trip_activities
expenses
trip_shares
user_preferences
saved_destinations
```

These tables cover essentially all mandatory application workflows.

The following can be deferred:

```text
admin_audit_logs
user_activity_events
```

because the admin/analytics dashboard is explicitly optional. 

---

# 42. Recommended Seed Data

For a successful hackathon demo, the database should contain seed data for:

### Cities

Example:

```text
Paris
Rome
Berlin
Amsterdam
London
Barcelona
Tokyo
Dubai
Singapore
New York
```

### Activities

Examples:

```text
Eiffel Tower Visit
Louvre Museum
Colosseum Tour
Vatican Museums
Berlin Walking Tour
Canal Cruise
```

Each activity should include:

```text
City
Type
Description
Estimated Cost
Duration
Image
```

This is a practical recommendation for demo readiness, not a requirement from the source.

---

# 43. Recommended Seed Scenarios

At least one demo account should have:

```text
User
  └── Trip: Europe Explorer
        ├── Paris
        │    ├── Eiffel Tower
        │    └── Louvre
        │
        ├── Rome
        │    ├── Colosseum
        │    └── Vatican
        │
        └── Berlin
             └── City Tour
```

and:

```text
Expenses
 ├── Transport
 ├── Stay
 ├── Activities
 └── Meals
```

This makes the complete product flow demonstrable during judging.

---

# 44. Final Schema Architecture

```text
                         ┌───────────────┐
                         │     USERS     │
                         └───────┬───────┘
                                 │
                  ┌──────────────┼──────────────┐
                  │              │              │
                  ▼              ▼              ▼
         USER_PREFERENCES      TRIPS    SAVED_DESTINATIONS
                                  │              │
                                  │              ▼
                                  │            CITIES
                                  │
                 ┌────────────────┼────────────────┐
                 │                │                │
                 ▼                ▼                ▼
            TRIP_STOPS        EXPENSES       TRIP_SHARES
                 │
                 │
                 ▼
               CITIES
                 │
                 │
                 ▼
          TRIP_ACTIVITIES
                 │
                 ▼
             ACTIVITIES
                 │
                 ▼
               CITIES
```

More precisely:

```text
USER
 │
 ├──< TRIPS
 │      │
 │      ├──< TRIP_STOPS >── CITY ──< ACTIVITIES
 │      │         │                │
 │      │         └──< TRIP_ACTIVITIES >──┘
 │      │
 │      ├──< EXPENSES
 │      │
 │      └──< TRIP_SHARES
 │
 ├── USER_PREFERENCES
 │
 └──< SAVED_DESTINATIONS >── CITY
```

---

# 45. Final Database Principle

The PostgreSQL schema should treat **Trip → Stop → Activity** as the core itinerary hierarchy:

```text
USER
  ↓
TRIP
  ↓
TRIP_STOP
  ↓
CITY
  ↓
TRIP_ACTIVITY
  ↓
ACTIVITY
```

while budgeting and sharing remain related capabilities:

```text
TRIP
 ├── EXPENSES
 └── TRIP_SHARES
```

This gives GlobeTrotter a clean relational model that directly supports the hackathon's required personalized multi-city itineraries, destination/activity discovery, estimated costs, calendar/timeline visualization, and public sharing. 

The exact endpoint-to-table mutations will be defined next in `04_API_DESIGN.md`.

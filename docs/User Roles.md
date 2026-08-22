# GlobeTrotter — User Roles & Permissions

## 1. Document Purpose

This document defines the user roles and authorization boundaries for GlobeTrotter.

The hackathon brief explicitly describes:

- Normal users/travelers who create and manage personalized trips.
- A shared/public itinerary experience for viewers.
- An optional Admin / Analytics Dashboard with user-management capabilities.

The source does **not** provide a formal role/permission matrix. Therefore, the role structure below is the proposed implementation design derived from the documented features.

The brief describes the product as a personalized travel-planning platform where users can create itineraries, discover destinations/activities, manage budgets, visualize plans, share plans, and manage their profile.

---

# 2. Role Model

GlobeTrotter should use three practical access contexts:

```text
1. USER
   ↓
   Authenticated traveler

2. PUBLIC VIEWER
   ↓
   Unauthenticated visitor viewing a shared itinerary

3. ADMIN
   ↓
   Authorized platform administrator
```

Important distinction:

> **PUBLIC VIEWER is an access context, not necessarily a stored `users.role` value.**

A visitor viewing a public itinerary does not need to become a registered user merely to read the shared plan.

---

# 3. Role Overview

| Role / Context | Authentication | Primary Purpose |
|---|---|---|
| `USER` | Required | Create and manage personal trips |
| `PUBLIC_VIEWER` | Not required for viewing | View shared public itineraries |
| `ADMIN` | Required | Platform analytics and optional user management |

---

# 4. Role 1 — USER

## Definition

A `USER` is a registered GlobeTrotter traveler who can create and manage their own travel plans.

This is the primary application role.

The source explicitly requires users to:

- Create/access accounts.
- Create customized multi-city itineraries.
- Assign dates and activities.
- Discover cities and activities.
- Review budgets.
- Visualize itineraries.
- Share plans.
- Manage profile/preferences.

---

# 5. USER — Authentication Permissions

A normal user can:

```text
Signup
Login
Logout
Reset / recover password
Access authenticated application
```

The brief explicitly requires email/password login, signup, forgot-password, and basic validation.

---

# 6. USER — Dashboard Permissions

A normal user can access:

```text
Dashboard / Home
```

and view:

- Welcome information.
- Recent/upcoming trips.
- Plan New Trip action.
- Recommended destinations.
- Budget highlights.

These are explicitly defined in the brief's Dashboard feature.

---

# 7. USER — Trip Permissions

A user can:

```text
CREATE      own trip
READ        own trip
UPDATE      own trip
DELETE      own trip
```

### Trip ownership

```text
USER A
  │
  ├── Trip 1
  ├── Trip 2
  └── Trip 3
```

User A must not directly modify:

```text
USER B's Trip 1
```

The My Trips requirements explicitly include viewing, editing, and deleting the user's trips.

---

# 8. USER — Itinerary Permissions

A user can fully manage the itinerary of trips they own.

### Stops

```text
CREATE stop
READ stop
UPDATE stop
DELETE stop
REORDER stops
```

### Activities

```text
SEARCH activities
ADD activity to own itinerary
READ scheduled activity
UPDATE scheduled activity
REMOVE activity
REORDER activities
```

The Itinerary Builder explicitly requires adding stops, selecting cities, assigning dates, assigning activities, and reordering cities.

The Calendar/Timeline explicitly requires activity drag-to-reorder and quick editing.

---

# 9. USER — City Discovery Permissions

A user can:

```text
Search cities
Filter by country
Filter by region
View destination metadata
View cost index
View popularity
Add a city to a trip
Save a destination
```

These capabilities are based on the City Search and Profile/Settings requirements.

---

# 10. USER — Activity Discovery Permissions

A user can:

```text
Search activities
Filter by type
Filter by cost
Filter by duration
View activity description
View activity image
Add activity
Remove activity from own itinerary
```

The source explicitly defines these activity-discovery capabilities.

---

# 11. USER — Budget Permissions

A user can view budget information for their own trips.

This includes:

```text
Total estimated cost
Transport costs
Stay costs
Activity costs
Meal costs
Average cost per day
Daily spending
Over-budget days
```

The brief explicitly requires these budget outputs.

If the implementation supports manual expenses/budget limits, the owner may also:

```text
CREATE expense
UPDATE expense
DELETE expense
UPDATE trip budget limit
```

These are implementation-level capabilities based on the proposed database/API design rather than explicit source requirements.

---

# 12. USER — Calendar / Timeline Permissions

A user can view their own itinerary in calendar/timeline form and modify activity placement.

```text
View calendar
View timeline
Expand days
Reorder activities
Quick edit activities
```

The source explicitly requires these capabilities.

---

# 13. USER — Sharing Permissions

A user can share trips they own.

```text
CREATE share link
VIEW own share links
REVOKE own share link
```

The shared result should provide:

```text
Public URL
Read-only itinerary
Trip summary
Social sharing capability
Copy Trip action
```

The brief explicitly requires these sharing capabilities. 

---

# 14. USER — Profile / Settings Permissions

A user can manage their own account:

```text
VIEW profile
UPDATE name
UPDATE profile photo
UPDATE email
UPDATE language preference
VIEW saved destinations
SAVE destination
REMOVE saved destination
DELETE account
```

These capabilities are directly represented in the Profile/Settings requirements. 

---

# 15. USER — Restrictions

A normal user must **not** be able to:

```text
Edit another user's private trip
Delete another user's trip
Modify another user's itinerary
Access another user's private profile
Access another user's saved destinations
Access admin analytics
Manage arbitrary users
```

The source does not explicitly state the permission model for these restrictions, but they follow from the brief's distinction between personal travel plans and the optional platform-level admin interface.

---

# 16. Role 2 — PUBLIC VIEWER

## Definition

A `PUBLIC_VIEWER` is a person accessing a shared itinerary through its public URL.

This role does not have to be a registered user for read-only viewing.

The source explicitly requires a public itinerary page with:

- Public URL.
- Itinerary summary.
- Read-only view.
- Copy Trip.
- Social sharing.



---

# 17. PUBLIC VIEWER — Permissions

A public viewer can:

```text
OPEN shared itinerary
VIEW trip summary
VIEW stops
VIEW cities
VIEW activities
VIEW public itinerary details
USE social sharing action
```

The viewer cannot modify the owner's original trip.

---

# 18. PUBLIC VIEWER — Copy Trip

The public viewer can use:

```text
Copy Trip
```

However, the recommended implementation is:

```text
PUBLIC VIEWER
      │
      ▼
Copy Trip
      │
      ▼
Authenticate / Create Account
      │
      ▼
Create a NEW trip
      │
      ▼
Viewer becomes owner
```

The source requires the Copy Trip feature but does not explicitly define whether copying requires authentication.

Therefore:

> The authentication requirement for Copy Trip is an implementation recommendation, not a source-defined rule.

---

# 19. PUBLIC VIEWER — Restrictions

A public viewer cannot:

```text
Edit original trip
Delete original trip
Reorder original stops
Edit original activities
Edit original budget
Access original owner's email
Access original owner's private profile
Access owner's saved destinations
Access admin features
```

The public page should expose only intentionally shareable trip information.

---

# 20. Role 3 — ADMIN

## Definition

`ADMIN` represents a privileged platform-level user.

The Admin / Analytics Dashboard is explicitly marked **Optional** in the hackathon brief. 

Therefore:

```text
ADMIN role
   =
Optional platform capability
```

The main traveler workflow does not depend on it.

---

# 21. ADMIN — Dashboard Permissions

If the optional Admin Dashboard is implemented, administrators can view:

```text
Trip creation statistics
Top cities
Top activities
User engagement statistics
Platform adoption/trends
```

These are explicitly listed in the source brief. 

---

# 22. ADMIN — User Management

The source also mentions:

```text
user management tools
```

for the optional Admin Dashboard.

The exact management operations are not defined by the source.

Therefore, possible implementation capabilities include:

```text
VIEW users
VIEW account status
ACTIVATE / DEACTIVATE users
```

But operations such as:

```text
DELETE arbitrary users
IMPERSONATE users
CHANGE passwords
```

should not be added automatically unless the team deliberately defines them.

---

# 23. ADMIN — Restrictions

Even an admin should not automatically be treated as the owner of every user's trips.

Recommended distinction:

```text
ADMIN
  │
  ├── Analytics access
  ├── Platform administration
  └── User management
```

versus:

```text
TRIP OWNER
  │
  └── Trip editing permissions
```

This keeps platform administration separate from personal trip ownership.

---

# 24. Recommended Stored Roles

In the `users` table:

```text
USER
ADMIN
```

Recommended SQL-level type:

```sql
CREATE TYPE user_role AS ENUM (
    'USER',
    'ADMIN'
);
```

Then:

```text
users.role
```

uses that type.

`PUBLIC_VIEWER` should generally **not** be stored in `users.role`, because a public viewer can be anonymous.

---

# 25. Recommended Authorization Model

Use:

```text
Authentication
      ↓
Role Check
      ↓
Resource Ownership Check
      ↓
Permission Check
```

Example:

```text
PATCH /api/v1/trips/:tripId
```

Flow:

```text
Is user authenticated?
        │
        ├── No → 401
        │
        ▼
Is user authorized?
        │
        ├── No → 403
        │
        ▼
Does trip belong to user?
        │
        ├── No → 403 / 404
        │
        ▼
Allow update
```

---

# 26. Ownership vs Role

This distinction is critical.

A user's ability to edit a trip should not depend only on:

```text
role = USER
```

Instead:

```text
role = USER
+
trip.user_id = current_user.id
```

Example:

```text
USER A
  role = USER
  owns Trip A
       ↓
  Can edit Trip A

USER B
  role = USER
  does not own Trip A
       ↓
  Cannot edit Trip A
```

---

# 27. Admin Ownership Exception

An admin may have platform-management capabilities, but it should not automatically mean:

```text
admin can edit every trip
```

Recommended:

```text
ADMIN → administrative capabilities
OWNER → trip editing capabilities
```

If the team later wants administrators to inspect private trips for support purposes, define that explicitly as a separate permission.

---

# 28. Permission Matrix

## Main Matrix

| Capability | User | Public Viewer | Admin |
|---|:---:|:---:|:---:|
| Signup/Login | ✅ | Optional | ✅ |
| View Dashboard | ✅ | ❌ | ✅* |
| Create Trip | ✅ | ❌ | ✅* |
| View Own Trips | ✅ | ❌ | ✅* |
| Edit Own Trip | ✅ | ❌ | ✅* |
| Delete Own Trip | ✅ | ❌ | ✅* |
| Add Stops | ✅ | ❌ | ✅* |
| Reorder Stops | ✅ | ❌ | ✅* |
| Search Cities | ✅ | ✅* | ✅ |
| Save Destination | ✅ | ❌ | ✅* |
| Search Activities | ✅ | ✅* | ✅ |
| Add Activities | ✅ | ❌ | ✅* |
| Reorder Activities | ✅ | ❌ | ✅* |
| View Budget | ✅ | Optional via share | ✅* |
| Edit Expenses | ✅ | ❌ | ✅* |
| View Calendar | ✅ | Via shared itinerary | ✅* |
| Create Share Link | ✅ | ❌ | ✅* |
| View Public Itinerary | ✅ | ✅ | ✅ |
| Copy Trip | ✅ | ✅** | ✅ |
| Edit Profile | ✅ | ❌ | ✅ |
| Saved Destinations | ✅ | ❌ | ✅* |
| Admin Analytics | ❌ | ❌ | ✅ |
| User Management | ❌ | ❌ | ✅ |
| Platform Administration | ❌ | ❌ | ✅ |

`*` = only if the corresponding admin/management functionality is intentionally implemented.

`**` = recommended to require authentication before creating a personal copied trip.

---

# 29. More Precise Permission Categories

Instead of thinking only in terms of roles, the backend should internally reason about four permission categories:

```text
1. PUBLIC
2. AUTHENTICATED USER
3. RESOURCE OWNER
4. ADMIN
```

Example:

### City Search

```text
PUBLIC / USER / ADMIN
```

### Edit Trip

```text
RESOURCE OWNER
```

### Public Shared Itinerary

```text
PUBLIC
```

### Admin Analytics

```text
ADMIN
```

This is more secure than simply checking:

```text
if role == USER
```

for every endpoint.

---

# 30. Endpoint Authorization Matrix

## Auth

```text
POST /auth/signup
→ PUBLIC

POST /auth/login
→ PUBLIC

POST /auth/forgot-password
→ PUBLIC

POST /auth/reset-password
→ PUBLIC / token-protected
```

---

## Dashboard

```text
GET /dashboard
→ AUTHENTICATED USER
```

---

## Trips

```text
POST /trips
→ AUTHENTICATED USER

GET /trips
→ AUTHENTICATED USER

GET /trips/:id
→ OWNER

PATCH /trips/:id
→ OWNER

DELETE /trips/:id
→ OWNER
```

---

## Cities

```text
GET /cities/search
→ PUBLIC or AUTHENTICATED USER
```

The source requires search but does not specify whether it should require login. Therefore, exposing destination discovery publicly is an implementation choice.

---

## Activities

```text
GET /activities/search
→ PUBLIC or AUTHENTICATED USER

GET /activities/:id
→ PUBLIC or AUTHENTICATED USER
```

---

## Itinerary

```text
GET /trips/:id/itinerary
→ OWNER

POST /trips/:id/stops
→ OWNER

PATCH /trips/:id/stops/:stopId
→ OWNER

DELETE /trips/:id/stops/:stopId
→ OWNER

PATCH /trips/:id/stops/reorder
→ OWNER

POST /trips/:id/stops/:stopId/activities
→ OWNER

PATCH /trips/:id/stops/:stopId/activities/:activityId
→ OWNER

DELETE /trips/:id/stops/:stopId/activities/:activityId
→ OWNER
```

---

# 31. Budget Authorization

Recommended:

```text
GET /trips/:id/budget
→ OWNER

POST /trips/:id/expenses
→ OWNER

PATCH /trips/:id/expenses/:expenseId
→ OWNER

DELETE /trips/:id/expenses/:expenseId
→ OWNER
```

For public itinerary sharing:

```text
GET /public/itineraries/:shareToken
→ PUBLIC
```

The public budget information should only be included if the owner intentionally shares that information.

---

# 32. Sharing Authorization

```text
POST /trips/:id/share
→ OWNER

GET /trips/:id/share
→ OWNER

DELETE /trips/:id/share/:shareId
→ OWNER

GET /public/itineraries/:shareToken
→ PUBLIC

POST /public/itineraries/:shareToken/copy
→ AUTHENTICATED USER
```

The Copy Trip authentication recommendation exists because the result should create a trip owned by the copying user.

---

# 33. Profile Authorization

```text
GET /users/me
→ AUTHENTICATED USER

PATCH /users/me
→ CURRENT USER

PATCH /users/me/preferences
→ CURRENT USER

DELETE /users/me
→ CURRENT USER

GET /saved-destinations
→ CURRENT USER

POST /saved-destinations
→ CURRENT USER

DELETE /saved-destinations/:cityId
→ CURRENT USER
```

---

# 34. Admin Authorization

```text
GET /admin/analytics/summary
→ ADMIN

GET /admin/analytics/cities
→ ADMIN

GET /admin/analytics/activities
→ ADMIN

GET /admin/users
→ ADMIN

PATCH /admin/users/:userId/status
→ ADMIN
```

These endpoints are only relevant if the optional admin functionality is implemented.

---

# 35. Authorization Middleware

Recommended Node.js middleware layers:

```text
authenticate
authorizeRole
authorizeOwnership
```

Example:

```text
router.patch(
    "/trips/:tripId",
    authenticate,
    authorizeOwnership("trip"),
    updateTrip
);
```

For admin:

```text
router.get(
    "/admin/analytics/summary",
    authenticate,
    authorizeRole("ADMIN"),
    getAnalyticsSummary
);
```

---

# 36. Permission Evaluation Example — Edit Trip

```text
Request
PATCH /trips/123
       │
       ▼
authenticate()
       │
       ├── Not authenticated → 401
       │
       ▼
Load Trip 123
       │
       ├── Not found → 404
       │
       ▼
Compare:
trip.user_id
      ==
currentUser.id
       │
       ├── No → 403
       │
       ▼
Validation
       │
       ▼
TripService
       │
       ▼
Update
```

---

# 37. Permission Evaluation Example — Public View

```text
Request
GET /public/itineraries/abc123
       │
       ▼
Find share token
       │
       ├── Not found → 404
       │
       ▼
Check share.active
       │
       ├── false → unavailable
       │
       ▼
Check expiry
       │
       ├── expired → unavailable
       │
       ▼
Load public-safe itinerary
       │
       ▼
Return read-only DTO
```

No owner authentication is required for this read operation.

---

# 38. Permission Evaluation Example — Copy Trip

```text
Public Share
      │
      ▼
POST /public/itineraries/:token/copy
      │
      ▼
Authenticate
      │
      ├── No → 401
      │
      ▼
Validate Share
      │
      ▼
Read Source Trip
      │
      ▼
Create New Trip
      │
      ▼
Set new_trip.user_id = current_user.id
      │
      ▼
Copy stops/activities
      │
      ▼
Return new trip
```

---

# 39. Data Isolation Rules

The backend must maintain:

```text
USER DATA ISOLATION
```

A normal user request must not return:

```text
another user's private trips
another user's expenses
another user's saved destinations
another user's profile details
```

The recommended database/API pattern is:

```text
currentUser.id
     ↓
resource ownership filter
     ↓
query/update
```

---

# 40. Public Data Isolation

A public itinerary should expose only:

```text
Trip public information
Stop information
City information
Activity information
Optional intentionally shared budget information
```

It should not expose:

```text
User email
Password hash
Private profile information
Saved destinations
Admin data
Private internal identifiers where unnecessary
```

---

# 41. Role Storage Recommendation

Recommended `users` table:

```text
id
name
email
password_hash
role
is_active
created_at
updated_at
```

Role values:

```text
USER
ADMIN
```

Do not store:

```text
PUBLIC_VIEWER
```

because public access can be anonymous.

---

# 42. Future Role Expansion

The current hackathon does not require more roles.

Future versions could introduce:

```text
TRAVEL_AGENT
EDITOR
MODERATOR
PARTNER
```

but these should **not** be implemented now unless new product requirements justify them.

Keep the authorization model simple during the hackathon.

---

# 43. Role-Based Navigation

## USER

Sidebar:

```text
Dashboard
My Trips
Discover
Calendar
Budget
Saved
Settings
```

## ADMIN

Could include:

```text
Dashboard
My Trips
Discover
Calendar
Budget
Saved
Settings
────────────
Admin
Analytics
Users
```

However, if an admin is also a normal traveler, they can retain the standard user experience in addition to admin navigation.

---

# 44. Public Navigation

A public viewer should see:

```text
GlobeTrotter Logo
        │
        ▼
Public Trip
        │
        ├── Trip Summary
        ├── Stops
        ├── Activities
        └── Copy Trip / Share
```

No private sidebar should be displayed.

---

# 45. Role-Based UI vs Backend Security

Important:

> Hiding a button is **not** authorization.

For example:

```text
❌ React hides Delete button
```

is not enough.

The backend must also reject:

```http
DELETE /api/v1/trips/:tripId
```

from a non-owner.

Correct:

```text
React UI restriction
+
Node.js authorization
+
Database ownership relationship
```

---

# 46. Recommended Security Order

Every protected request should go through:

```text
1. Authenticate
       ↓
2. Validate request
       ↓
3. Determine role
       ↓
4. Check resource ownership
       ↓
5. Check business permission
       ↓
6. Execute operation
```

This should be consistently applied across the backend.

---

# 47. Role and Database Relationship

```text
USERS
 │
 ├── role = USER
 │     │
 │     └── owns → TRIPS
 │
 └── role = ADMIN
       │
       └── platform administration
```

Trip ownership remains a separate relationship:

```text
TRIPS.user_id → USERS.id
```

This is the authoritative owner reference.

---

# 48. Role-Based Audit Recommendations

For sensitive admin operations, an optional audit log can capture:

```text
admin_user_id
action
target_type
target_id
timestamp
metadata
```

Example:

```text
ADMIN
 ↓
Deactivate User
 ↓
admin_audit_logs
```

This table is optional because the Admin Dashboard itself is optional in the hackathon brief.

---

# 49. Minimum Roles Needed for Hackathon

Do not overcomplicate the access-control model.

Implement:

```text
USER
ADMIN (optional)
```

and treat:

```text
PUBLIC VIEWER
```

as a public access context.

This is enough to satisfy the described product.

---

# 50. Recommended Implementation Priority

## P0 — Mandatory

```text
USER
 ├── Authentication
 ├── Trip ownership
 ├── Itinerary ownership
 ├── Budget ownership
 ├── Sharing ownership
 └── Profile ownership
```

## P1 — Required for Public Sharing

```text
PUBLIC VIEWER
 └── Read-only shared itinerary
```

## P2 — Optional

```text
ADMIN
 ├── Analytics
 └── User management
```

---

# 51. Final Permission Matrix — CRUD View

| Resource | User Own | User Others | Public Viewer | Admin |
|---|---|---|---|---|
| Profile | R/W/D | None | None | Admin-defined |
| Trips | C/R/U/D | None | Shared Read | Admin-defined |
| Stops | C/R/U/D | None | Shared Read | Admin-defined |
| Trip Activities | C/R/U/D | None | Shared Read | Admin-defined |
| Cities | Read/Search | Read/Search | Optional Read | Read |
| Activities | Read/Search | Read/Search | Optional Read | Read |
| Expenses | C/R/U/D own | None | Shared/Optional | Admin-defined |
| Share Links | C/R/Delete own | None | Read via token | Admin-defined |
| Saved Destinations | C/R/D own | None | None | Admin-defined |
| Analytics | None | None | None | Read |
| User Management | None | None | None | Admin |

`C/R/U/D` means:

```text
Create / Read / Update / Delete
```

---

# 52. Final Recommended Role Architecture

```text
                         GLOBETROTTER
                              │
             ┌────────────────┼────────────────┐
             │                │                │
             ▼                ▼                ▼
           USER         PUBLIC VIEWER         ADMIN
             │                │                │
             │                │                │
             ▼                ▼                ▼
        Own Trips       Shared Trips       Analytics
        Own Itinerary   Read Only          User Management*
        Own Budget      Copy Trip          Platform Data
        Profile         Share             Administration*
        Saved Places
```

`*` = optional capabilities because the Admin/Analytics module is explicitly optional in the source brief. 

---

# 53. Final Authorization Principle

GlobeTrotter should follow this rule:

```text
ROLE
  +
AUTHENTICATION
  +
RESOURCE OWNERSHIP
  +
BUSINESS RULE
  =
FINAL ACCESS DECISION
```

In practical terms:

```text
USER
→ can manage THEIR trips

PUBLIC VIEWER
→ can view INTENTIONALLY SHARED trips

ADMIN
→ can access OPTIONAL platform administration
```

This keeps the permission model simple enough for the hackathon while preventing the most important security mistake: treating role alone as sufficient permission to modify travel data.

---

# 54. Source Traceability

The role model is derived from the source requirements:

- **Account/authentication:** Login/Signup requirements.
- **Personal trip planning:** Multi-city itineraries, dates, activities, budgets. 
- **Trip management:** Create, list, view, edit, delete. fileciteturn0file0L58-L75
- **Discovery:** Cities and activities. fileciteturn0file0L83-L98
- **Budget:** Cost breakdown and alerts.
- **Sharing:** Public URL, read-only access, Copy Trip. 
- **Profile/settings:** User data and preferences. 
- **Admin:** Analytics/user-management functionality explicitly marked optional. 

The formal role names, permission matrix, authorization middleware design, and ownership rules in this document are implementation recommendations derived from those source requirements.

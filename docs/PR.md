# GlobeTrotter — Project Requirements

## 1. Document Purpose

This document defines the functional and non-functional requirements for the **GlobeTrotter** hackathon project.

It is derived directly from the supplied hackathon brief, including its vision, mission, problem statement, feature list, screen descriptions, and mockup reference. Requirements that are explicit in the brief are marked as **Required**. Where the brief does not define an implementation detail, this document states the requirement without inventing a technology choice.

**Source:** `GlobeTrotter.pdf` (6 pages).

---

## 2. Product Overview

### 2.1 Product Name

**GlobeTrotter — Empowering Personalized Travel Planning**

### 2.2 Product Vision

GlobeTrotter is intended to be a **personalized, intelligent, and collaborative travel-planning platform** that helps users:

- Explore destinations and activities.
- Create and manage personalized multi-city trips.
- Organize stops, dates, durations, and activities.
- Estimate and understand trip costs.
- Visualize the journey through itineraries, calendars, and timelines.
- Share travel plans with other people.

The overall vision is explicitly described as an end-to-end travel planning experience that combines flexibility, interactivity, destination discovery, budgeting, visualization, and sharing. 

---

## 3. Problem to Solve

The application must simplify the complexity of planning a **multi-city trip**.

The core problem is not merely storing a list of destinations. The platform must bring together:

1. Trip creation.
2. Multi-city itinerary construction.
3. Travel dates and durations.
4. Activities attached to stops.
5. Destination/activity discovery.
6. Estimated budgeting.
7. Visual itinerary and calendar views.
8. Sharing of plans.
9. User profile and preference management.

The hackathon brief specifically requires the application to demonstrate proper use of a **relational database** for complex travel data such as user-specific itineraries, stops, activities, and estimated expenses.

---

# 4. Project Goals

## 4.1 Primary Goals

The system must enable a user to:

- Create a customized multi-city itinerary.
- Assign travel dates to a trip and its stops.
- Add cities/stops to the itinerary.
- Assign activities to itinerary stops.
- Reorder cities/stops.
- Search for cities and discover destinations.
- Search for activities.
- View activity information including cost-related information.
- Estimate total trip cost.
- View cost breakdowns.
- Identify average cost per day.
- Detect over-budget days.
- Visualize the trip as an itinerary.
- Visualize the trip as a calendar/timeline.
- Share an itinerary publicly.
- Allow another person to view a shared itinerary in read-only form.
- Allow a viewer to copy a shared trip.
- Manage profile information and preferences.

These goals directly correspond to the project mission and feature descriptions in the brief.

## 4.2 Secondary / Optional Goal

The brief includes an **Admin / Analytics Dashboard** as optional functionality.

If implemented, it should support:

- User/trip usage monitoring.
- Trip creation statistics.
- Popular cities.
- Popular activities.
- User engagement statistics.
- Basic user-management tools.

This functionality is explicitly marked **Optional** in the source brief.

---

# 5. Scope

## 5.1 In Scope

The minimum intended product scope includes:

- Authentication.
- Dashboard/Home.
- Trip creation.
- Trip listing and management.
- Itinerary construction.
- City discovery/search.
- Activity discovery/search.
- Itinerary visualization.
- Budget and cost breakdown.
- Calendar/timeline visualization.
- Public/shared itinerary.
- Profile/settings.
- Responsive desktop/mobile experience.
- Relational persistence for users, trips, stops, activities, and expenses.

## 5.2 Optional Scope

- Admin / Analytics Dashboard.

## 5.3 Not Explicitly Defined by the Brief

The brief does **not** specify:

- A mandatory programming language.
- A mandatory frontend framework.
- A mandatory backend framework.
- A mandatory database product.
- A mandatory external travel API.
- A mandatory authentication provider.
- A payment gateway.
- Hotel/flight booking functionality.
- Live ticket prices.
- Real-time navigation.
- Maps/navigation turn-by-turn functionality.

These must not be treated as mandatory requirements unless the team deliberately adds them as implementation enhancements.

---

# 6. Functional Requirements

## FR-01 — User Authentication

### Requirement

The system must provide an authentication entry point where users can create or access their account.

### Required capabilities

- Login with Username(email) and password.
- Signup/account creation (First Name, Last Name, Email, Phone Number, City, Country, Photo).
- Forgot-password flow.
- Basic input validation.
- Successful authentication must allow the user to manage personal travel plans.

### Acceptance Criteria

- A user can enter Username(email) and password.
- Invalid input is validated before submission.
- A registered user can log in.
- A new user can create an account.
- A forgot-password action is available.
- Authenticated users can access personal travel functionality.

The source explicitly defines these components for the Login / Signup screen.

---

## FR-02 — Dashboard / Home

### Requirement

The system must provide a central dashboard after authentication.

### Required capabilities

The dashboard should provide:

- Welcome message.
- Recent or upcoming trips.
- Quick access to trip planning.
- “Plan New Trip” action.
- Recommended destinations.
- Budget highlights.
- Popular/inspiration-oriented city content where applicable.

### Acceptance Criteria

- User sees a personalized welcome state.
- Existing trips can be accessed from the dashboard.
- User can start a new trip directly.
- Destination inspiration is visible.
- Budget highlights can be surfaced for relevant trips.

The brief defines the Dashboard as the central navigation/inspiration hub and explicitly lists these components.

---

## FR-03 — Create Trip

### Requirement

The user must be able to create a new trip.

### Required trip fields

- Trip name.
- Start date.
- End date.
- Trip description.
- Optional cover photo.
- Save action.

### Validation / business behavior

At minimum:

- Trip name must be supplied.
- Start and end dates must represent a valid trip period.
- The trip must be associated with the authenticated user.

### Acceptance Criteria

- User can open the Create Trip flow.
- User can enter trip metadata.
- User can optionally upload a cover photo.
- Saving creates a persistent trip.
- The trip becomes accessible from My Trips.

The source defines the Create Trip screen and its fields directly.

---

## FR-04 — My Trips / Trip Management

### Requirement

The user must have a list of trips they have created.

### Each trip summary should expose

- Trip name.
- Date range.
- Destination/stop count.
- View action.
- Edit action.
- Delete action.

### Acceptance Criteria

- Only the user's relevant trips are shown in their personal trip list.
- The user can open a trip.
- The user can edit a trip.
- The user can delete a trip.
- Trip summary information is visible without opening the trip.

This directly follows the My Trips requirements in the source.

---

## FR-05 — Itinerary Builder

### Requirement

The system must allow users to construct a complete multi-city itinerary.

### Required capabilities

- Add a stop.
- Select a city for the stop.
- Assign travel dates to the stop.
- Define stop duration through the selected travel period.
- Assign activities to a stop.
- Reorder cities/stops.

### Acceptance Criteria

- A trip can contain multiple stops/cities.
- Each stop is linked to a city.
- Each stop has its own travel dates.
- Activities can be attached to an individual stop.
- Stop order can be changed.
- Changes persist with the trip.

The source describes the Itinerary Builder as the interface for adding cities, dates, and activities and specifically requires stop creation and city reordering.

---

## FR-06 — Itinerary View

### Requirement

The application must provide a structured visual representation of the completed itinerary.

### Required capabilities

- Day-wise layout.
- City headers.
- Activity blocks.
- Activity time.
- Activity cost.
- Calendar/list view toggle.

### Acceptance Criteria

- User can review a complete trip without editing every item.
- Activities are grouped or displayed according to the itinerary date/city.
- Time and estimated cost are visible for activity entries where available.
- User can switch between supported itinerary presentation modes.

The source explicitly specifies these itinerary-view components.

---

## FR-07 — City Search / Destination Discovery

### Requirement

The user must be able to search for cities/destinations and add them to a trip.

### Required capabilities

- Search bar.
- City/destination results.
- Country information.
- Cost index.
- Popularity information.
- “Add to Trip” action.
- Country/region filtering.

### Acceptance Criteria

- A user can search for a city.
- Search results expose useful destination metadata.
- A city can be added to a trip.
- Results can be filtered by country/region.

The brief explicitly defines these components for City Search.

---

## FR-08 — Activity Search / Activity Discovery

### Requirement

The user must be able to discover activities for an itinerary stop.

### Activity information / controls

Activities should support:

- Activity category/type.
- Cost-related information.
- Duration.
- Description.
- Image/visual information where available.
- Add activity.
- Remove activity.
- Filtering by type.
- Filtering by cost.
- Filtering by duration.

### Example activity categories from the brief

- Sightseeing.
- Food tours.
- Adventure activities.

These are examples given in the brief, not a closed category list.

### Acceptance Criteria

- Activities can be browsed for a selected stop/city.
- User can filter activities.
- User can inspect quick activity information.
- User can add an activity to the itinerary.
- User can remove an activity.

The source defines the Activity Search screen and these filters/actions directly.

---

## FR-09 — Trip Budget & Cost Breakdown

### Requirement

The system must automatically estimate and summarize the expected trip cost.

### Minimum cost categories

- Transport.
- Stay/accommodation.
- Activities.
- Meals.

### Required outputs

- Estimated total cost.
- Category-wise cost breakdown.
- Average cost per day.
- Visual charts such as pie/bar representations.
- Over-budget day alerts.

### Acceptance Criteria

- The application calculates a trip-level estimated cost from available estimates.
- The user can see the cost split by category.
- Daily spending estimates can be reviewed.
- The interface can indicate days that exceed the applicable budget.

The source explicitly requires these budget capabilities.

### Important Requirement Interpretation

The phrase **“estimate trip budgets automatically”** means the application should derive totals from stored trip information rather than requiring the user to manually calculate the overall trip amount. The brief does not prescribe a specific estimation algorithm or pricing provider.

---

## FR-10 — Calendar / Timeline View

### Requirement

The system must provide a calendar-based or vertical timeline representation of the journey.

### Required capabilities

- Calendar component.
- Expandable day views.
- Drag-to-reorder activities.
- Quick editing options.

### Acceptance Criteria

- The user can view the itinerary chronologically.
- A day can be expanded to inspect its activities.
- Activities can be reordered.
- Quick editing is available from the timeline/calendar experience.

The source explicitly specifies this functionality. 

---

## FR-11 — Public / Shared Itinerary

### Requirement

The user must be able to share an itinerary with others.

### Required capabilities

- Public/shared URL.
- Read-only itinerary presentation.
- Itinerary summary.
- “Copy Trip” action.
- Social-media sharing capability.

### Acceptance Criteria

- A shareable itinerary can be exposed through a public URL.
- A viewer without editing rights can inspect the itinerary.
- A viewer can copy the trip into their own planning context through the provided action.
- The shared representation does not expose editing controls for the original owner's trip.

The source describes the Shared/Public Itinerary View as a read-only, shareable page with a public URL and Copy Trip functionality. 

---

## FR-12 — User Profile / Settings

### Requirement

The user must be able to manage account information, preferences, and privacy-related controls.

### Required capabilities

- Edit First Name.
- Edit Last Name.
- Edit profile photo.
- Edit email.
- Edit phone number.
- Edit city.
- Edit country.
- Language preference.
- Delete account.
- Saved destinations list.

### Acceptance Criteria

- User profile information can be updated.
- User preferences can be changed.
- Saved destinations can be managed.
- Account deletion is available.

The source explicitly defines these components for the User Profile / Settings screen. 

---

## FR-13 — Admin / Analytics Dashboard (Optional)

### Requirement

An optional admin interface may be implemented to monitor platform usage.

### Potential capabilities

- Trip creation tables/charts.
- Popular cities.
- Popular activities.
- User engagement statistics.
- User management tools.

### Acceptance Criteria

When implemented:

- Access must be restricted to administrative users.
- Analytics must summarize stored platform data.
- User-management capabilities must not be exposed to normal users.

The source explicitly labels this screen **Optional**. 

---

# 7. Data Requirements

The project must use a **relational database**.

At minimum, the persisted domain must support relationships between:

- Users.
- Trips.
- Trip stops/cities.
- Activities.
- Activity assignments within trips.
- Estimated expenses / budget information.
- Sharing/public itinerary state.
- User preferences/profile information.

The brief explicitly requires relational storage for complex travel data including user-specific itineraries, stops, activities, and estimated expenses. fileciteturn0file0L33-L36

### Important constraint

The exact table structure is intentionally not defined in this requirements document. The detailed relational design belongs to the separate **Database Schema** document.

---

# 8. User Experience Requirements

## UX-01 — User-Centric Experience

The application must be intuitive and focused on helping the traveler organize a journey rather than making the user manage raw travel data.

## UX-02 — Responsive Experience

The application should provide a smooth experience across:

- Desktop.
- Mobile.

The source explicitly calls for a rich and user-friendly experience across desktop or mobile platforms. fileciteturn0file0L37-L40

## UX-03 — Dynamic Interface

The user interface should adapt to the user's trip flow.

Examples supported by the brief include:

- Adding stops to a trip.
- Showing activities within a selected stop.
- Viewing a trip in list/calendar/timeline form.
- Showing budget information based on itinerary data.

The brief explicitly states that the interface should adapt to each user's trip flow. fileciteturn0file0L33-L36

---

# 9. Non-Functional Requirements

The source brief gives fewer explicit technical constraints than functional ones. The following requirements are therefore limited to what the brief clearly implies or explicitly requests.

## NFR-01 — Responsiveness

The application UI should work across desktop and mobile form factors.

## NFR-02 — Usability

Major workflows should be intuitive:

1. Authenticate.
2. Create trip.
3. Add destinations/stops.
4. Add activities.
5. Review itinerary.
6. Review budget.
7. Share itinerary.

## NFR-03 — Data Integrity

The system must preserve relationships between:

- User → Trips.
- Trip → Stops.
- Stop → City.
- Stop → Activities.
- Trip → Expenses/Budget information.

## NFR-04 — Persistence

Created trips and itinerary information must be persisted so that users can return to them from the application.

## NFR-05 — Access Control

Personal travel information must be associated with the correct user, while public itinerary data must be intentionally shareable.

## NFR-06 — Read-Only Sharing

A publicly shared itinerary must behave as a read-only representation of the original plan.

## NFR-07 — Maintainability

The feature set should be implemented as separable functional areas so that authentication, trip management, itinerary planning, search, budgeting, sharing, and profile management can evolve independently.

> Note: This modularity statement is a project-engineering recommendation derived from the breadth of the required features; the brief does not prescribe a specific software architecture.

---

# 10. Core Business Rules

The following rules are necessary to make the stated requirements internally consistent. They are implementation-level interpretations rather than separately stated requirements in the source.

## BR-01 — Trip Ownership

A created trip belongs to the user who created it.

## BR-02 — Stop Belongs to a Trip

A trip stop must be associated with a specific trip.

## BR-03 — Stop Represents a Destination

A stop must identify a city/destination.

## BR-04 — Activity Belongs to a Stop Context

When an activity is added during itinerary planning, it must be associated with the relevant trip stop/city context.

## BR-05 — Trip Date Boundaries

Stop dates should fall within the overall trip date range.

## BR-06 — Ordering Matters

Trip stops have an explicit order because the brief requires city/stops to be reorderable.

## BR-07 — Activities Have Temporal Placement

Activities displayed in day-wise and calendar/timeline views need a date/time or equivalent ordering context.

## BR-08 — Budget Is Derived

Trip-level estimated cost should be derived from component estimates such as transport, stay, activities, and meals.

## BR-09 — Public Sharing Does Not Grant Ownership

Sharing an itinerary should not automatically transfer editing rights.

## BR-10 — Copy Trip Creates a Separate Planning Context

The “Copy Trip” action should create or initialize a new trip for the person copying it rather than giving that person direct editing access to the owner's original trip.

> BR-10 is a logical interpretation of the brief's “Copy Trip” feature; the source does not explicitly define the backend behavior.

---

# 11. Requirement Priorities

For hackathon execution, the requirements should be prioritized as follows.

## P0 — Must Demonstrate

These form the core judging/demo flow:

1. Login / Signup.
2. Dashboard / Home.
3. Create Trip.
4. My Trips.
5. Itinerary Builder.
6. City Search.
7. Activity Search.
8. Itinerary View.
9. Budget & Cost Breakdown.
10. Calendar / Timeline.
11. Shared/Public Itinerary.
12. Relational persistence.
13. Responsive UI.

## P1 — Important Supporting Features

- User Profile / Settings.
- Saved destinations.
- Advanced filtering.
- Quick editing from timeline/calendar.
- Social sharing polish.

## P2 — Optional / Enhancement

- Admin / Analytics Dashboard.

---

# 12. Primary End-to-End User Journey

The application should support this complete flow:

```text
Sign Up / Login
      ↓
Dashboard / Home
      ↓
Create New Trip
      ↓
Enter Trip Details
      ↓
Add City / Stop
      ↓
Assign Stop Dates
      ↓
Search & Add Activities
      ↓
Reorder Stops / Activities
      ↓
Generate / View Budget
      ↓
Review Itinerary
      ↓
Open Calendar / Timeline
      ↓
Share Public Itinerary
      ↓
Viewer Can View / Copy Trip
```

This journey combines the individual screen requirements in the source into one coherent product workflow.

---

# 13. Minimum Viable Hackathon Demonstration

A strong minimum demonstration should be able to show one complete realistic example:

### Example flow

**User**
→ signs in  
→ creates “Europe Summer Trip”  
→ selects a start and end date  
→ adds multiple cities  
→ assigns dates to each city  
→ searches for activities  
→ adds activities to individual stops  
→ reorders stops  
→ views the day-wise itinerary  
→ opens the budget dashboard  
→ sees transport/stay/activity/meal estimates  
→ checks the calendar/timeline  
→ generates a public share link  
→ opens the public read-only itinerary  
→ copies the trip.

This demonstrates the majority of the brief's required functionality in a single connected scenario.

---

# 14. Acceptance Criteria for the Overall Project

The hackathon solution should be considered functionally complete when all of the following are demonstrable:

- [ ] A user can create/login to an account.
- [ ] A user can see a dashboard with trips and destination inspiration.
- [ ] A user can create a trip with name, dates, description, and optional cover photo.
- [ ] A user can list, view, edit, and delete trips.
- [ ] A user can add multiple city stops to a trip.
- [ ] A user can assign dates/durations to stops.
- [ ] A user can reorder stops.
- [ ] A user can search cities and add them to a trip.
- [ ] A user can search/filter activities.
- [ ] A user can attach activities to trip stops.
- [ ] Activities can expose time and estimated cost information.
- [ ] The complete itinerary can be viewed day-wise.
- [ ] Calendar/list or timeline visualization is available.
- [ ] Activities can be reordered from the timeline/calendar experience.
- [ ] The system calculates and displays estimated trip cost.
- [ ] Budget is broken down into transport, stay, activities, and meals.
- [ ] Average cost per day is visible.
- [ ] Over-budget days can be identified.
- [ ] A trip can be shared through a public URL.
- [ ] Shared trips are read-only.
- [ ] A viewer can use “Copy Trip”.
- [ ] User profile/preferences can be edited.
- [ ] Data is persisted in a relational database.
- [ ] The interface works on desktop and mobile layouts.
- [ ] The optional admin dashboard is present only if the team chooses to implement it.

---

# 15. Explicitly Deferred to Other Documents

This Project Requirements document intentionally does **not** define the detailed:

- System architecture.
- Service/component boundaries.
- Data-flow diagrams.
- API endpoint contracts.
- Database tables/columns/indexes.
- Detailed user-role permission matrix.
- Page-by-page module breakdown.
- UI design system, colors, typography, components, and interaction specifications.

Those will be covered independently in the remaining project documents:

1. `01_PROJECT_REQUIREMENTS.md` — **This document**
2. `02_ARCHITECTURE.md`
3. `03_DATA_FLOW.md`
4. `04_API_DESIGN.md`
5. `05_DATABASE_SCHEMA.md`
6. `06_USER_ROLES.md`
7. `07_MODULES_PAGE_WISE.md`
8. `08_DESIGN_AND_UI.md`

---

## Final Requirement Principle

The project should be judged as a **complete travel-planning workflow**, not as a collection of disconnected screens.

The core success condition is:

> **A user can go from “I want to plan a trip” to a structured, multi-city, date-aware, activity-rich, budget-aware itinerary that can be visualized and shared.**


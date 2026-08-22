# 🌍 GlobeTrotter — Next-Gen AI-Ready Travel Planning & Expense Management Platform

<div align="center">

[![React](https://img.shields.io/badge/React-19.2.8-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-v4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon_Serverless-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Prisma](https://img.shields.io/badge/Prisma-5.14.0-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Zod](https://img.shields.io/badge/Zod-3.23-3E67B1?style=for-the-badge&logo=zod&logoColor=white)](https://zod.dev/)
[![Swagger](https://img.shields.io/badge/Swagger-OpenAPI_3.0-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)](https://swagger.io/)

<p align="center">
  <strong>An enterprise-grade, full-stack travel orchestration platform built for the Odoo Hackathon.</strong><br>
  Seamlessly construct multi-city itineraries, discover world destinations, manage real-time expense budgets, visualize schedules on interactive timelines, and securely share trips globally.
</p>

[🎥 Watch Video Demo](https://drive.google.com/file/d/1fEGlFQIn-KaUqE-GwGT5U8W1c6lxeZEL/view?usp=drive_link) • [Explore Documentation](./docs/Architecture.md) • [API Specification (Swagger)](#-interactive-api-documentation) • [Quick Start](#-quick-start--local-development) • [Database Schema](#-database-architecture--schema) • [Contributing](#-contributing)

</div>

---

## 🎥 Project Video Demonstration

> 📺 **Watch the Full Walkthrough**: Experience GlobeTrotter in action with our comprehensive end-to-end video demonstration showcasing user registration, multi-city trip creation, drag-and-drop itinerary scheduling, timeline visualizations, dynamic budget tracking, and public sharing.
>
> 🔗 **[Watch Video Demo on Google Drive](https://drive.google.com/file/d/1fEGlFQIn-KaUqE-GwGT5U8W1c6lxeZEL/view?usp=drive_link)**

---

## 🌟 Executive Summary & Highlights

**GlobeTrotter** is a modern, modular web application engineered to eliminate the fragmentation and friction in travel planning. By combining multi-stop itinerary building, intelligent budget calculations, rich master-data discovery, and instant social sharing into a unified, responsive interface, GlobeTrotter offers an end-to-end travel lifecycle manager.

### Why GlobeTrotter Stands Out
- **Zero Friction Planning**: Effortlessly add, arrange, and drag-and-drop cities, dates, and customized activity itineraries with time slots and estimated costs.
- **Relational Integrity**: Built on serverless **PostgreSQL (Neon)** using **Prisma ORM**, ensuring ACID compliance, relational integrity across multi-nested stops, and high query performance.
- **Dynamic Real-Time Budgeting**: Comprehensive financial oversight with automatic currency calculation, categorical breakdown (`Transport`, `Stay`, `Activity`, `Meal`, `Other`), and over-budget triggers.
- **Universal Sharing & Cloning**: Generate secure, unique public tokens (`nanoid`) for read-only itinerary sharing with instant 1-click trip cloning for other travelers.
- **Hardened Security**: Equipped with HTTP-only JWT session cookies, Helmet HTTP headers, CORS origin verification, tiered rate limiting, and strict runtime schema validation via Zod.

---

## ✨ Key Features Matrix

| Module | Features & Capabilities |
| :--- | :--- |
| **Authentication & Profile** | • Secure email/password login and registration with Bcrypt hashing<br>• Password recovery via Nodemailer SMTP reset tokens<br>• User profile management (name, phone, location, avatar)<br>• Preferences customization (language, default currencies) |
| **Trip Management** | • Multi-city trip creation with cover photos, dates, and budget caps<br>• Status filtering (`Upcoming`, `Past`, `Ongoing`)<br>• Soft-delete mechanism preserving relational data integrity<br>• Quick search and sort by start date or update recency |
| **Itinerary Builder** | • Multi-city Stop orchestration with chronological validation<br>• Drag-and-drop stop and activity reordering<br>• Activity scheduling with date, start/end timestamps, and notes<br>• Full hierarchical nesting (`Trip` ➔ `Stops` ➔ `Activities`) |
| **Calendar & Timeline** | • Day-by-day interactive timeline visualization<br>• Per-day activity stacking with duration indicators<br>• Schedule conflict detection and gap analysis |
| **Budget & Expense Tracker** | • Real-time overall budget tracking with progress indicators<br>• Per-category allocation (`Stay`, `Transport`, `Food`, `Activities`)<br>• Daily average spending calculations and over-limit warnings<br>• Comprehensive expense CRUD linked directly to specific stops |
| **Discovery Engine** | • Rich master dataset of world cities and activities with photos & cost indices<br>• Filter by region, country, cost level, and popularity score<br>• One-click bookmarking via `Saved Destinations` |
| **Social Sharing & Cloning** | • Shareable read-only links with custom cryptographic tokens<br>• Public itinerary view accessible without authentication<br>• 1-Click "Clone to My Trips" feature allowing users to replicate shared plans |
| **Admin & Platform Insights** | • Centralized platform KPI metrics (Total Users, Active Trips, Total Spend)<br>• Top visited cities and popular activities ranking<br>• User account status administration (Activate / Deactivate) |

---

## 🏗️ System Architecture

GlobeTrotter employs a **Modular Monolith Three-Tier Architecture** that guarantees fast API latency, high developer productivity, clear domain boundaries, and zero microservice overhead.

### High-Level Architecture Diagram

```mermaid
graph TD
    subgraph Client_Layer ["Client Layer (React 19 SPA)"]
        UI[React UI Components]
        Router[React Router DOM v7]
        State[Zustand Stores / Auth Store]
        Charts[Recharts / React Calendar]
    end

    subgraph API_Gateway ["API Gateway & Security Layer"]
        CORS[CORS Policy]
        Helmet[Helmet Security Headers]
        RateLimit[Express Rate Limiter]
        CookieAuth[HTTP-Only Cookie / JWT Auth]
        ZodVal[Zod Schema Validation]
    end

    subgraph Application_Layer ["Application Layer (Node.js / Express Modular Monolith)"]
        AuthMod[Auth & Users Module]
        TripMod[Trips & Stops Module]
        ItinMod[Itinerary & Activities Module]
        BudgetMod[Budget & Expenses Module]
        ShareMod[Sharing & Public Module]
        DiscMod[Cities & Activities Discovery]
        AdminMod[Admin & Analytics Module]
    end

    subgraph Data_Layer ["Data Layer (Neon PostgreSQL + Prisma ORM)"]
        Prisma[Prisma ORM Client]
        NeonDB[(Neon Serverless PostgreSQL)]
    end

    UI --> Router
    Router --> State
    State -->|HTTP / JSON Requests| CORS
    CORS --> Helmet --> RateLimit --> CookieAuth --> ZodVal
    ZodVal --> Application_Layer
    Application_Layer --> Prisma
    Prisma --> NeonDB
```

### Request / Response Lifecycle

```text
[ Client Browser ]
       │
       ▼  (HTTPS / Cookie: access_token)
[ Express Middleware Stack ]
       ├─► Helmet (Security Headers)
       ├─► CORS (Origin Verification & Credentials)
       ├─► Rate Limiter (Global: 200 req/15m | Auth: 20 req/15m)
       ├─► Cookie Parser & JWT Verification
       └─► Zod Validation Middleware (Request Body & Query validation)
       │
       ▼
[ Module Controller (e.g. trips.controller.js) ]
       │  (Extracts verified user ID & sanitized payload)
       ▼
[ Module Service (e.g. trips.service.js) ]
       │  (Executes business logic, date calculations & budget rollups)
       ▼
[ Prisma ORM Client (schema.prisma) ]
       │  (Parameterized query execution with connection pooling)
       ▼
[ Neon Serverless PostgreSQL Database ]
```

---

## 💻 Technology Stack

### **Frontend**
- **Framework**: [React 19](https://react.dev/) — Latest React primitives with blazing fast rendering
- **Build Tool**: [Vite 8](https://vitejs.dev/) — Instant Hot Module Replacement (HMR) and optimized rollup bundling
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) — Next-generation engine with modern design system tokens
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) — Minimalist, predictable global store for auth and state
- **Routing**: [React Router DOM v7](https://reactrouter.com/) — Declarative nested client-side routing
- **Icons & Visuals**: [Lucide React](https://lucide.dev/) — Clean, customizable iconography
- **Charts & Visualization**: [Recharts](https://recharts.org/) — SVG-based composable budget and analytics charts
- **Calendar**: [React Calendar](https://github.com/wojtekmaj/react-calendar) — Flexible schedule date-grid component

### **Backend**
- **Runtime**: [Node.js](https://nodejs.org/) (v18+ LTS / v20 LTS)
- **Framework**: [Express.js](https://expressjs.com/) (v4.19) — High performance HTTP server
- **Database & ORM**: [PostgreSQL (Neon)](https://neon.tech/) & [Prisma ORM](https://www.prisma.io/) (v5.14)
- **Validation**: [Zod](https://zod.dev/) — Strict schema validation for requests and params
- **Authentication**: [JSON Web Tokens (JWT)](https://jwt.io/) stored in secure HTTP-Only Cookies
- **Security**: [Helmet](https://helmetjs.github.io/), [CORS](https://github.com/expressjs/cors), [Express Rate Limit](https://github.com/express-rate-limit/express-rate-limit), [Bcrypt.js](https://github.com/dcodeIO/bcrypt.js)
- **API Documentation**: [Swagger JSDoc](https://github.com/Surnet/swagger-jsdoc) & [Swagger UI Express](https://github.com/scottie1984/swagger-ui-express)
- **Email Service**: [Nodemailer](https://nodemailer.com/) (Password Reset dispatching)
- **Logging**: [Morgan](https://github.com/expressjs/morgan)

---

## 🗄️ Database Architecture & Schema

GlobeTrotter leverages a normalized relational database schema designed to support complex multi-city trips, hierarchical itineraries, and granular cost tracking.

### Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o| user_preferences : "has"
    users ||--o{ trips : "owns"
    users ||--o{ saved_destinations : "bookmarks"
    users ||--o{ trip_shares : "creates"
    
    trips ||--o{ trip_stops : "contains"
    trips ||--o{ expenses : "logs"
    trips ||--o{ trip_shares : "shares"
    
    cities ||--o{ trip_stops : "visited in"
    cities ||--o{ activities : "offers"
    cities ||--o{ saved_destinations : "saved as"
    
    trip_stops ||--o{ trip_activities : "schedules"
    trip_stops ||--o{ expenses : "incurs"
    
    activities ||--o{ trip_activities : "referenced by"

    users {
        string id PK
        string first_name
        string last_name
        string email UK
        string password_hash
        enum role "USER | ADMIN"
        boolean is_active
        timestamp created_at
    }

    trips {
        string id PK
        string user_id FK
        string name
        date start_date
        date end_date
        decimal budget_limit
        string budget_currency
        timestamp deleted_at
    }

    trip_stops {
        string id PK
        string trip_id FK
        string city_id FK
        int stop_order
        date start_date
        date end_date
        string notes
    }

    trip_activities {
        string id PK
        string stop_id FK
        string activity_id FK
        date activity_date
        string start_time
        string end_time
        int activity_order
        decimal estimated_cost
        string currency_code
    }

    expenses {
        string id PK
        string trip_id FK
        string stop_id FK
        date expense_date
        enum category "TRANSPORT | STAY | ACTIVITY | MEAL | OTHER"
        decimal amount
        string currency_code
    }

    cities {
        string id PK
        string name
        string country_name
        string country_code
        decimal cost_index
        decimal popularity_score
        decimal latitude
        decimal longitude
    }

    activities {
        string id PK
        string city_id FK
        string name
        string type
        decimal estimated_cost
        int duration_minutes
    }

    trip_shares {
        string id PK
        string trip_id FK
        string share_token UK
        boolean is_active
        string created_by FK
        timestamp expires_at
    }
```

### Core Data Models

| Model | Table | Description |
| :--- | :--- | :--- |
| `User` | `users` | Core user identity, credentials, role (`USER`, `ADMIN`), and account state |
| `UserPreference` | `user_preferences` | User-level localization and customization settings (e.g. language) |
| `City` | `cities` | Master database of world cities with geo-coordinates, cost index, and popularity score |
| `Activity` | `activities` | Master catalog of attractions, tours, and experiences tied to specific cities |
| `Trip` | `trips` | Parent entity for travel plans with budget limits, date intervals, and cover art |
| `TripStop` | `trip_stops` | City stop on a trip timeline with start/end dates and sequence ordering |
| `TripActivity` | `trip_activities` | Scheduled activity attached to a stop with time slots and order indices |
| `Expense` | `expenses` | Categorized expenditures with currency and direct stop attribution |
| `TripShare` | `trip_shares` | Unique cryptographic access tokens for public itinerary sharing |
| `SavedDestination` | `saved_destinations` | User bookmarks for favorite cities |

---

## 🔌 REST API Reference & Endpoints

### 📖 Interactive API Documentation

GlobeTrotter comes with **OpenAPI 3.0 (Swagger)** documentation. When running the backend server locally, navigate to:

```text
http://localhost:3000/docs
-- or --
http://localhost:3000/api-docs
```

### Endpoint Summary Table

All endpoints are versioned under the `/api/v1` prefix.

#### 🔐 Authentication & Account (`/api/v1/auth`, `/api/v1/users`)
| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/auth/signup` | Register new account and set HTTP-only cookie | ❌ |
| `POST` | `/auth/login` | Authenticate user and issue JWT cookie | ❌ |
| `POST` | `/auth/logout` | Clear authentication cookie | ❌ |
| `POST` | `/auth/forgot-password` | Generate and email password reset token | ❌ |
| `POST` | `/auth/reset-password` | Reset password using verified token | ❌ |
| `GET` | `/users/me` | Fetch authenticated user profile | ✅ |
| `PATCH` | `/users/me` | Update user profile information | ✅ |
| `PATCH` | `/users/me/preferences` | Update language and user preferences | ✅ |

#### ✈️ Trips & Multi-City Stops (`/api/v1/trips`)
| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/trips` | List user trips (with status filter & pagination) | ✅ |
| `POST` | `/trips` | Create a new trip | ✅ |
| `GET` | `/trips/:tripId` | Get trip details and summary | ✅ |
| `PATCH` | `/trips/:tripId` | Update trip basic metadata | ✅ |
| `DELETE` | `/trips/:tripId` | Soft-delete a trip | ✅ |
| `POST` | `/trips/:tripId/stops` | Add a city stop to a trip | ✅ |
| `PATCH` | `/trips/:tripId/stops/reorder` | Reorder stops within a trip | ✅ |
| `GET` | `/trips/:tripId/stops/:stopId` | Get stop details with scheduled activities | ✅ |
| `PATCH` | `/trips/:tripId/stops/:stopId` | Update stop dates and notes | ✅ |
| `DELETE` | `/trips/:tripId/stops/:stopId` | Remove a stop from the trip | ✅ |

#### 📅 Itinerary & Activity Scheduling (`/api/v1/trips/:tripId`)
| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/trips/:tripId/itinerary` | Fetch full nested itinerary (`Trip` ➔ `Stops` ➔ `Activities`) | ✅ |
| `GET` | `/trips/:tripId/calendar` | Get date-grouped timeline calendar view | ✅ |
| `POST` | `/trips/:tripId/stops/:stopId/activities` | Schedule an activity into a stop | ✅ |
| `PATCH` | `/trips/:tripId/stops/:stopId/activities/reorder`| Reorder activities for a specific day/stop | ✅ |
| `PATCH` | `/trips/:tripId/stops/:stopId/activities/:tripActivityId` | Modify activity scheduled times/notes | ✅ |
| `DELETE` | `/trips/:tripId/stops/:stopId/activities/:tripActivityId` | Remove scheduled activity | ✅ |

#### 💰 Budget & Expenses (`/api/v1/trips/:tripId`)
| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/trips/:tripId/budget` | Get budget totals, category breakdown, & alerts | ✅ |
| `PATCH` | `/trips/:tripId/budget` | Update overall trip budget limit and currency | ✅ |
| `GET` | `/trips/:tripId/expenses` | List all tracked expenses for a trip | ✅ |
| `POST` | `/trips/:tripId/expenses` | Log a new expense item | ✅ |
| `PATCH` | `/trips/:tripId/expenses/:expenseId` | Update expense details | ✅ |
| `DELETE` | `/trips/:tripId/expenses/:expenseId` | Delete an expense entry | ✅ |

#### 🌐 Sharing & Public Discovery (`/api/v1`)
| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/trips/:tripId/share` | Generate public share link with token | ✅ |
| `GET` | `/trips/:tripId/share` | List active share links for a trip | ✅ |
| `DELETE` | `/trips/:tripId/share/:shareId` | Revoke a public share link | ✅ |
| `GET` | `/public/itineraries/:shareToken` | Read-only public itinerary view | ❌ |
| `POST` | `/public/itineraries/:shareToken/copy` | Clone shared itinerary to user's account | ✅ |
| `GET` | `/cities/search` | Search & filter master cities catalog | ❌ |
| `GET` | `/activities/search` | Search & filter master activities catalog | ❌ |
| `GET` | `/saved-destinations` | List user's bookmarked destinations | ✅ |
| `POST` | `/saved-destinations` | Bookmark a city | ✅ |

#### 🛡️ Admin & Analytics (`/api/v1/admin`)
| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/admin/analytics/summary` | Get platform metrics (Users, Trips, Spend) | ✅ (Admin) |
| `GET` | `/admin/analytics/cities` | Top popular cities breakdown | ✅ (Admin) |
| `GET` | `/admin/analytics/activities` | Top popular activities breakdown | ✅ (Admin) |
| `GET` | `/admin/users` | List all registered users | ✅ (Admin) |
| `PATCH` | `/admin/users/:userId/status`| Toggle active status of a user | ✅ (Admin) |

---

## 👥 User Roles & Permissions

GlobeTrotter enforces Role-Based Access Control (RBAC) across three primary authorization contexts:

```text
┌───────────────────────────────────────────────────────────────────────┐
│                          AUTHORIZATION TIERS                          │
├───────────────────┬───────────────────┬───────────────────────────────┤
│   PUBLIC VIEWER   │       USER        │             ADMIN             │
│   (Unregistered)  │   (Traveler)      │        (Platform Admin)       │
├───────────────────┼───────────────────┼───────────────────────────────┤
│ • View Shared     │ • All Viewer      │ • All User capabilities       │
│   Itineraries     │   capabilities    │ • View Global Platform KPIs   │
│ • Search Master   │ • Create & Manage │ • View Popularity Analytics   │
│   Cities          │   Personal Trips  │ • Audit & Manage All Users    │
│ • Search Master   │ • Build Schedules │ • Toggle User Active/Inactive │
│   Activities      │ • Track Expenses  │                               │
│                   │ • Share & Clone   │                               │
└───────────────────┴───────────────────┴───────────────────────────────┘
```

---

## 📁 Project Directory Structure

```text
GlobeTrotter/
├── README.md                      # Comprehensive Production Documentation
├── docs/                          # Architectural and Functional Specs
│   ├── Api_Design.md              # REST API Design and Contract
│   ├── Architecture.md            # High-level System Architecture
│   ├── Data Flow.md               # End-to-end data lifecycle diagrams
│   ├── Database Schema.md         # Full Database & Prisma specifications
│   ├── Design.md                  # UI/UX, Color Tokens & Typography Specs
│   ├── Modules.md                 # Page-wise feature breakdown
│   ├── PR.md                      # Pull Request and Code Review Guide
│   ├── Settings.md                # System configuration guides
│   └── User Roles.md              # Access control specifications
│
├── backend/                       # Node.js + Express + Prisma API
│   ├── package.json               # Backend dependencies and scripts
│   ├── .env.example               # Backend environment template
│   ├── prisma/
│   │   ├── schema.prisma          # Prisma Schema with PostgreSQL models
│   │   └── seed.js                # Database seeder (Cities & Activities)
│   └── src/
│       ├── server.js              # Server bootstrapper and port listener
│       ├── app.js                 # Express app factory, CORS, Helmet, Docs
│       ├── config/
│       │   ├── env.js             # Environment variable validator
│       │   ├── prisma.js          # Singleton Prisma Client instance
│       │   └── swagger.js         # OpenAPI 3.0 Swagger configuration
│       ├── middleware/
│       │   ├── auth.middleware.js # JWT Cookie verification middleware
│       │   ├── role.middleware.js # RBAC Admin guard middleware
│       │   ├── validate.middleware.js # Zod schema validation middleware
│       │   ├── error.middleware.js# Centralized error handler
│       │   └── notFound.middleware.js
│       ├── routes/
│       │   └── index.js           # Main API router mounting all modules
│       ├── validators/            # Zod validation schemas
│       ├── utils/                 # Token generator, Mailer, Helpers
│       └── modules/               # Domain-driven modular components
│           ├── auth/              # Signup, Login, Logout, Password Reset
│           ├── users/             # Profile, Preferences, Account
│           ├── trips/             # Trip CRUD and Ownership guards
│           ├── stops/             # Multi-city Stops and Reordering
│           ├── tripActivities/    # Scheduled activity management
│           ├── itinerary/         # Nested itinerary & Calendar timelines
│           ├── budget/            # Budget calculation and limits
│           ├── expenses/          # Stop-level and trip-level expenses
│           ├── sharing/           # Share token generation and management
│           ├── public/            # Read-only shared view & Trip cloning
│           ├── cities/            # Master city discovery
│           ├── activities/        # Master activity discovery
│           ├── savedDestinations/ # City bookmarks
│           ├── dashboard/         # Aggregated home widgets
│           ├── admin/             # Analytics and user administration
│           └── health/            # Health check endpoint
│
└── frontend/                      # React 19 + Vite + Tailwind CSS SPA
    ├── package.json               # Frontend dependencies and scripts
    ├── vite.config.js             # Vite configuration with API Proxy
    ├── index.html                 # Single Page Application HTML shell
    └── src/
        ├── main.jsx               # React DOM root entrypoint
        ├── App.jsx                # Router configuration & Auth verification
        ├── index.css              # Global styles & Tailwind v4 themes
        ├── store/
        │   └── useAuthStore.js    # Zustand store for Auth & User session
        ├── components/
        │   ├── layout/
        │   │   └── AppLayout.jsx  # Primary app layout with Sidebar & Header
        │   └── ui/                # Reusable UI primitives (Button, Card, Input)
        └── pages/
            ├── Login.jsx          # Login view with session establishment
            ├── Register.jsx       # Registration view
            ├── Dashboard.jsx      # Home dashboard with statistics & quick actions
            ├── MyTrips.jsx        # Trips list with status filters & search
            ├── CreateTrip.jsx     # Multi-step trip creation wizard
            ├── DetailedViewItinerary.jsx # Itinerary builder & Drag-and-Drop scheduler
            ├── ViewItinerary.jsx  # Visual itinerary timeline & map
            ├── YourItineraries.jsx# Shared itineraries overview
            ├── PublicItineraries.jsx # Public shared itinerary viewer
            ├── Budget.jsx         # Financial analytics, charts & expenses
            └── Settings.jsx       # User settings & profile editor
```

---

## 🚀 Quick Start & Local Development

Follow this step-by-step guide to get GlobeTrotter running locally in under 5 minutes.

### Prerequisites
- **Node.js**: `v18.0.0` or higher (recommended `v20.x LTS`)
- **npm**: `v9.0.0` or higher
- **PostgreSQL Database**: A free [Neon PostgreSQL](https://neon.tech/) database instance or a local PostgreSQL server.

---

### 1. Clone Repository

```bash
git clone https://github.com/Sayantan-dev1003/GlobeTrotter.git
cd GlobeTrotter
```

---

### 2. Backend Setup

1. **Navigate to the backend folder**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in `backend/` based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your connection details:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
   PORT=5000
   NODE_ENV=development
   JWT_SECRET="your_secure_random_jwt_secret_key_here"
   JWT_EXPIRES_IN="7d"
   COOKIE_SECURE=false
   COOKIE_SAME_SITE=lax
   FRONTEND_URL="http://localhost:3000"
   APP_URL="http://localhost:3000"
   ```

4. **Run Prisma Migrations & Seed Database**:
   Push the schema to your Neon database and seed the master cities/activities:
   ```bash
   npx prisma db push
   npm run seed
   ```

---

### 3. Frontend Setup

1. **Navigate to the frontend folder**:
   ```bash
   cd ../frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

---

### 4. Launch Development Environment

You can start both servers in separate terminal tabs:

**Terminal 1 — Backend Server:**
```bash
cd backend
npm run dev
# 🚀 Backend running at http://localhost:3000
# 📑 Swagger API Docs at http://localhost:3000/docs
```

**Terminal 2 — Frontend Application:**
```bash
cd frontend
npm run dev
# 💻 Frontend running at http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser to start exploring GlobeTrotter!

---

## 🔐 Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Type | Required | Default | Description |
| :--- | :---: | :---: | :---: | :--- |
| `DATABASE_URL` | `string` | **Yes** | — | Neon PostgreSQL connection URI with SSL parameter |
| `PORT` | `number` | No | `3000` | Port number for Express server |
| `NODE_ENV` | `string` | No | `development` | Environment mode (`development`, `production`, `test`) |
| `JWT_SECRET` | `string` | **Yes** | — | Cryptographic secret for signing JWT tokens |
| `JWT_EXPIRES_IN` | `string` | No | `7d` | Access token lifespan (e.g. `7d`, `24h`) |
| `COOKIE_SECURE` | `boolean` | No | `false` | Set to `true` in production (requires HTTPS) |
| `COOKIE_SAME_SITE` | `string` | No | `lax` | Cookie SameSite policy (`lax`, `strict`, `none`) |
| `FRONTEND_URL` | `string` | No | `http://localhost:5173` | Allowed CORS origin for frontend client |
| `APP_URL` | `string` | No | `http://localhost:3000` | Base domain for generating public share links |
| `SMTP_HOST` | `string` | No | — | SMTP mail server for password recovery |
| `SMTP_PORT` | `number` | No | `587` | SMTP mail server port |
| `SMTP_USER` | `string` | No | — | SMTP username / sender address |
| `SMTP_PASS` | `string` | No | — | SMTP application password |
| `SMTP_FROM` | `string` | No | — | Display sender address in outbound emails |

### Frontend (`frontend/vite.config.js`)
The frontend is pre-configured with a Vite reverse proxy forwarding `/api/v1` calls to `http://localhost:3000`. No separate `.env` is required for standard local development.

---

## 🛡️ Security & Reliability

GlobeTrotter implements defense-in-depth security principles across every tier:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        SECURITY ARCHITECTURE                           │
├──────────────────────────┬─────────────────────────────────────────────┤
│ HTTP-Only Cookies        │ Prevents XSS attacks by keeping JWT tokens  │
│                          │ inaccessible to browser JavaScript.         │
├──────────────────────────┼─────────────────────────────────────────────┤
│ Helmet Protection        │ Configures secure HTTP response headers to  │
│                          │ mitigate clickjacking, MIME sniffing, etc.  │
├──────────────────────────┼─────────────────────────────────────────────┤
│ Dual Tier Rate Limiting  │ • 200 requests / 15 mins globally           │
│                          │ • 20 requests / 15 mins on /api/v1/auth     │
├──────────────────────────┼─────────────────────────────────────────────┤
│ Zod Runtime Validation   │ Validates and sanitizes all incoming JSON   │
│                          │ payloads and parameters before processing.  │
├──────────────────────────┼─────────────────────────────────────────────┤
│ Bcrypt Password Hashing  │ Salted hashing with 10 salt rounds.         │
├──────────────────────────┼─────────────────────────────────────────────┤
│ SQL Injection Defense    │ Prisma ORM parameterized queries guarantee  │
│                          │ complete protection against SQL injections. │
└──────────────────────────┴─────────────────────────────────────────────┘
```

---

## 📊 Admin & Analytics Engine

The platform provides administrative intelligence accessible to users with the `ADMIN` role:

- **Executive Platform KPIs**: Real-time totals of registered travelers, active itineraries, scheduled activities, and total tracked travel expenditure.
- **Destination Trends**: Aggregated metrics revealing top-booked cities and popularity scores across all user trips.
- **Activity Popularity**: Discover which attractions are scheduled most frequently.
- **Account Governance**: Complete user listing with search, filtering, and single-click account status modification (`Active` / `Inactive`).

---

## 🛣️ Roadmap & Future Vision

- [ ] **🤖 AI Itinerary Assistant**: Integration with Google Gemini to auto-generate personalized itineraries based on budget and travel style.
- [ ] **⚡ Real-time Collaboration**: WebSocket-driven multiplayer trip planning for groups and families.
- [ ] **⛅ Weather Forecast Sync**: Live 14-day weather forecasts integrated directly into day-by-day itinerary views.
- [ ] **📱 Progressive Web App (PWA)**: Offline itinerary access, boarding pass storage, and mobile home-screen installability.
- [ ] **💱 Multi-Currency Converter**: Live FX rate integration for seamless on-the-go currency conversions.

---

## 🤝 Contributing Guidelines

We welcome contributions from the community! To contribute:

1. **Fork the repository** on GitHub.
2. **Create a Feature Branch**:
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. **Commit your changes**:
   ```bash
   git commit -m "feat: Add AmazingFeature with comprehensive tests"
   ```
4. **Push to the branch**:
   ```bash
   git push origin feature/AmazingFeature
   ```
5. **Open a Pull Request**: Detail the changes made, screenshots, and test instructions following our [Pull Request Guide](./docs/PR.md).

---

### Acknowledgements
- **Odoo Hackathon**: For providing the inspiring problem statement and challenge framework.
- **Neon**: For lightning-fast serverless PostgreSQL database hosting.
- **Prisma & Vite Communities**: For incredible developer tooling.

<div align="center">
  <sub>Built with ❤️ for globetrotters and adventurous minds worldwide.</sub>
</div>
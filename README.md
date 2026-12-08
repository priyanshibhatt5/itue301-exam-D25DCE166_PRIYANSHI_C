# SwiftParcel — Courier Booking & Tracking System

**ITUE301: Advanced Web Development Frameworks · Open-Book Practical Examination (Set A)**

SwiftParcel is a full-stack courier booking and tracking platform built with **React (Vite)**, **Express.js**, and **MongoDB with Mongoose**, featuring JWT authentication, role-based access control, lazy-loaded agent tooling, `node-cache` response caching, and asynchronous `EventEmitter` notifications.

---

## Project Structure

```text
├── backend/
│   ├── config/db.js
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFoundHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/cache.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## MongoDB Setup Steps

1. Start MongoDB locally on port `27017` (either via the Windows Service `net start MongoDB` / `Start-Service MongoDB`, or directly with a local data path):
   ```powershell
   mongod --dbpath "D:\AWDF FINAL\mongodb-data" --port 27017 --wiredTigerCacheSizeGB 0.25
   ```
   *(If MongoDB reports `Not enough space` / `ENOMEM` on a 4 GB RAM system, close memory-heavy background apps first so Windows has at least ~350 MB free virtual commit memory.)*
2. Seed the database with 4 hubs (including 1 with `isOperational: false`), a delivery agent (`role: 'agent'`), a sample customer, and 5 sample parcels:
   ```bash
   cd backend
   npm run seed
   ```
   **Seeded Accounts:**
   - **Customer:** `priyanshi@swiftparcel.in` / `Customer@123`
   - **Delivery Agent:** `agent@swiftparcel.in` / `Agent@123`

---

## Backend Run Instructions

1. Navigate to `/backend` and create `.env` from `.env.example`:
   ```bash
   cd backend
   cp .env.example .env
   ```
   Configure `PORT=5000`, `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel`, and `JWT_SECRET=<your_secret>`.
2. Install dependencies and start the API server:
   ```bash
   npm install
   node server.js
   # or
   npm start
   ```
   The API listens on `http://localhost:5000` with base path `/api/v1`.

---

## Frontend Run Instructions

1. Navigate to `/frontend` and create `.env` from `.env.example`:
   ```bash
   cd frontend
   cp .env.example .env
   ```
   Set `VITE_API_URL=http://localhost:5000`.
2. Install dependencies and start the Vite development server:
   ```bash
   npm install
   npm run dev
   ```
   Open `http://localhost:5173` in Chrome.
3. Build for production:
   ```bash
   npm run build
   ```

---

## Task 2: Lazy Loading Bundle-Size Measurement

`AgentPanel` was first built with a static ES import and then refactored to `React.lazy(() => import('./pages/AgentPanel'))` wrapped in `<Suspense>`. Measured outputs from `npm run build` (`vite v5.4.21`):

| Build Configuration | Main JS Bundle | Gzipped Size | Separate Agent Chunk |
| --- | --- | --- | --- |
| Before lazy loading (static import) | `178.20 kB` (`index-DmibpECD.js`) | `57.50 kB` | None |
| After lazy loading (`React.lazy` + `Suspense`) | `178.19 kB` (`index-D8CK-Oy6.js`) | `57.71 kB` | `1.32 kB` (`AgentPanel-RVBeBf6X.js`, `0.63 kB` gzip) |

`AgentPanel` is split into its own chunk (`AgentPanel-RVBeBf6X.js`) that is downloaded only when an authenticated `agent` navigates to `/agent` (on the first lazy route, Vite also includes its ~1.3 kB module-preload helper in the main entry chunk).

---

## Task 3: Richardson Maturity Model Level

**Level Reached: Level 2 (Resources + HTTP Verbs + HTTP Status Codes)**

Our API models domain entities as distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`) and pairs them with semantically appropriate HTTP verbs (`GET`, `POST`, `PATCH`) rather than tunneling actions through a single `POST` endpoint (Level 1). It also consistently uses standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`) to communicate outcomes, stopping short of Level 3 because responses do not embed HATEOAS hypermedia control links.

---

## Task 5(b): `GET /api/v1/hubs` Cache Response-Time Evidence

Record 3 `X-Cache: MISS` (initial load or after `PATCH /api/v1/hubs/:id` invalidation) and 3 `X-Cache: HIT` response times in Postman for `GET http://localhost:5000/api/v1/hubs`:

| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | _record in Postman_ | _record in Postman_ |
| 2 | _record in Postman_ | _record in Postman_ |
| 3 | _record in Postman_ | _record in Postman_ |
| **Average** | **_avg MISS ms_** | **_avg HIT ms_** |

**Interpretation:** Cached (`HIT`) responses are served directly from `node-cache` in process memory without querying MongoDB over TCP, eliminating database round-trip and query overhead and significantly lowering peak-hour latency.

---

## Task 5(d): Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 Express instances behind a load balancer, in-memory `node-cache` breaks cache consistency because each instance maintains a separate local cache: invalidating `hubs:all` on instance A during `PATCH /api/v1/hubs/:id` leaves stale hub data cached on instances B and C until their TTL expires. Similarly, an in-process `EventEmitter` only dispatches `parcel-booked` listeners inside the single Node process that handled the HTTP request, so listeners or workers running on other instances miss events and any queued background task is lost if that process restarts. To preserve **stateless service design**, replace `node-cache` with a shared external cache such as **Redis** so all 3 instances read and invalidate one authoritative cache, and replace the local `EventEmitter` with a durable distributed message broker/queue such as **Redis Pub/Sub, BullMQ, or RabbitMQ** so any worker instance can consume events reliably.

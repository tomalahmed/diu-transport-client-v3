# DIU Smart Transport (Client)

Student / teacher portal and admin dashboard for DIU campus bus tracking, seat booking, and operations.

> Final Defense Project · Frontend (Vite + React)

## Live demo

**Production:** [https://diu-smart-transport.vercel.app/](https://diu-smart-transport.vercel.app/)

| Side | URL |
|---|---|
| Frontend (this repo) | https://diu-smart-transport.vercel.app/ |
| Backend API | https://diu-transport-backend-v3.onrender.com |

Deploy pairing notes: see sibling docs `docs/DEPLOY_VERCEL_RENDER.md` in the project workspace (or backend README).

---

## Screenshots

Drop images into `docs/screenshots/` using these **exact filenames**. Markdown below will light up once the files exist.

| Filename | Screen |
|---|---|
| `ss-home.png` | Home / hero |
| `ss-routes.png` | Routes |
| `ss-schedule.png` | Schedule |
| `ss-live-tracking.png` | Live Tracking (signed-in map) |
| `ss-login.png` | Student / teacher login |
| `ss-booking.png` | Book a Seat |
| `ss-my-bookings.png` | My Bookings |
| `ss-notifications.png` | Navbar notifications bell |
| `ss-admin-dashboard.png` | Admin dashboard |
| `ss-admin-trips.png` | Admin trips (Depart / Complete) |
| `ss-admin-boarding.png` | Admin boarding |
| `ss-admin-fines.png` | Admin fines |

```text
docs/screenshots/
  ss-home.png
  ss-routes.png
  ss-schedule.png
  ss-live-tracking.png
  ss-login.png
  ss-booking.png
  ss-my-bookings.png
  ss-notifications.png
  ss-admin-dashboard.png
  ss-admin-trips.png
  ss-admin-boarding.png
  ss-admin-fines.png
```

### Preview

![Home — ss-home.png](docs/screenshots/ss-home.png)

![Live Tracking — ss-live-tracking.png](docs/screenshots/ss-live-tracking.png)

![Book a Seat — ss-booking.png](docs/screenshots/ss-booking.png)

![My Bookings — ss-my-bookings.png](docs/screenshots/ss-my-bookings.png)

![Notifications — ss-notifications.png](docs/screenshots/ss-notifications.png)

![Admin Trips — ss-admin-trips.png](docs/screenshots/ss-admin-trips.png)

![Admin Boarding — ss-admin-boarding.png](docs/screenshots/ss-admin-boarding.png)

![Admin Fines — ss-admin-fines.png](docs/screenshots/ss-admin-fines.png)

---

## Features

### Public (no login)

- Browse home, routes, schedule, drivers, contact, and policy
- DIU Bus Assistant on those pages (and on tracking and booking once signed in)

### Login required

- **Live Tracking** — guests who open Track Bus are sent to login, then back to the map
- **Notifications** — arrival pings, waypoints, and fine updates in the navbar bell
- **Wakeup Ping** / browser alerts on Live Tracking
- Seat booking and My Bookings
- Unpaid fine blocking (students) synced live when admin marks paid

Students and teachers register with a `@diu.edu.bd` email, confirm the 6-digit code, then sign in. Google sign-in uses the same DIU domain. Staff accounts use `/admin/login`. The login screens do not print demo passwords.

### Admin

- Fleet, routes, schedules, trips, boarding, bookings monitor, fines
- Depart starts a trip GPS simulation for that bus’s route while **BUS-003** demo stays on Route 3
- Mark Boarded / Mark Not Boarded (no-show → fine)
- Live ops tracking under `/admin/tracking`

---

## Tech stack

- React 19 + TypeScript + Vite
- React Router (lazy routes)
- Tailwind CSS + Radix / shadcn-style UI
- Leaflet map, Socket.io client, Sonner toasts
- Auth token from the API, kept in the browser by `AuthContext`

---

## Getting started

### Prerequisites

- Node.js 18+
- Running backend (local or Render) — see `diu-transport-backend-v3`

### Install

```bash
cd diu-transport-client-v3
npm install
```

### Environment

Create `.env` (or set in Vercel):

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Production example:

```env
VITE_API_URL=https://diu-transport-backend-v3.onrender.com/api
VITE_SOCKET_URL=https://diu-transport-backend-v3.onrender.com
```

No trailing slash. Vite bakes these in at **build** time.

### Dev / build

```bash
npm run dev      # http://localhost:5173
npm run build    # dist/
```

---

## Project layout (high level)

```text
src/app/
  pages/           # Public portal (Home, Tracking, Booking, …)
  admin/pages/     # Admin dashboard
  components/      # Navbar, map, loaders, UI kit
  context/         # Auth + notification feed
  lib/             # api, socket, types
```

---

## Related backend

API + Socket.io + GPS simulator live in `diu-transport-backend-v3`.

Health check: `GET /api/health`

---

**Last updated:** 2026-12-08

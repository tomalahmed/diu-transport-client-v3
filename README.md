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

<img width="1921" height="5201" alt="screencapture-diu-smart-transport-vercel-app-2026-12-12-18_04_32" src="https://github.com/user-attachments/assets/2da03b77-020f-4527-a5e2-7c30dae86728" />

<img width="1921" height="927" alt="screencapture-diu-smart-transport-vercel-app-login-2026-12-12-18_06_49" src="https://github.com/user-attachments/assets/39330f3b-9501-485f-9fc1-631f15530dc6" />

<img width="1921" height="1372" alt="screencapture-diu-smart-transport-vercel-app-admin-2026-12-12-18_07_33 (1)" src="https://github.com/user-attachments/assets/2f8f412f-f501-4b41-ae35-595917a6c2bc" />

<img width="1921" height="2390" alt="screencapture-diu-smart-transport-vercel-app-booking-2026-12-12-18_15_27 (1)" src="https://github.com/user-attachments/assets/1fb9562b-69ab-4752-a0e7-620975c05619" />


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

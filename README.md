# Doctor Tracker — Frontend Application

## Description

Doctor Tracker is a secure, multi-page clinical administration web application that gives healthcare coordinators a clean workspace to onboard physicians, manage patient assignments per doctor, inspect system-wide patient records, and visualize caseload and date-based trends. Built with Next.js App Router, TypeScript, Tailwind CSS, and Recharts, it communicates directly with the standalone Express + MongoDB REST API.

## Setup Guide

### Prerequisites

- Node.js `>= 20.x`
- Running instance of `doctor-tracker-backend` (default: `http://localhost:5000`)

### Step-by-Step Local Installation

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   Variables in `.env.example`:
   - `NEXT_PUBLIC_API_URL=http://localhost:5000/api`

3. **Run the development server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

4. **Verify production build locally**

   ```bash
   npm run typecheck
   npm run lint
   npm run build
   npm start
   ```

## System Architecture

```
Browser (Next.js App Router)
   ├── Edge Middleware (src/middleware.ts)
   │     Redirects unauthenticated requests to /login
   ├── AuthContext + ProtectedRoute
   │     Validates JWT against GET /api/auth/me on load
   ├── /login            -> POST /api/auth/login
   ├── / & /dashboard    -> GET /api/dashboard/analytics (Recharts KPIs + Charts)
   ├── /doctors          -> GET/POST /api/doctors + /api/doctors/filters
   ├── /doctors/[id]     -> GET /api/doctors/:id, GET/POST/DELETE /api/doctors/:id/patients
   └── /patients         -> GET/POST/PUT/DELETE /api/patients + /api/patients/filters
```

## Technical Decisions

1. **Decoupled REST Client with Edge Route Guard & Bearer Auth (`dt_session` + `Authorization: Bearer`)**: Because the Next.js frontend and Express backend are independently deployable applications (e.g., Vercel + Render), relying solely on cross-site `httpOnly` cookies can fail under strict third-party cookie policies. Upon login, the client sends the JWT in the `Authorization: Bearer` header to the Express API while setting a lightweight `dt_session` marker cookie for Next.js `middleware.ts` to perform instant server-side redirects on protected routes. `AuthContext` then verifies token integrity with `GET /api/auth/me`.
2. **Debounced Filtering, `AbortController` Cancellation, and Memoized View Components**: Search inputs on `/doctors`, `/doctors/[id]`, and `/patients` use a `useDebouncedValue` hook (300ms) paired with `AbortController` request cancellation so rapid typing never triggers stale responses or redundant re-renders. Chart containers (`DateTrendsChart`, `DoctorsLoadChart`), KPI strips (`KpiCards`), and pagination controls (`Pagination`) are isolated and wrapped in `React.memo`.

## Visual Evidence

Captured full-page Desktop (`1440×900`) and Mobile (`390×844`) screenshots stored under `docs/screenshots/`:

| View | Desktop | Mobile |
| --- | --- | --- |
| Login (`/login`) | ![Login Desktop](docs/screenshots/login-desktop.png) | ![Login Mobile](docs/screenshots/login-mobile.png) |
| Dashboard (`/`) | ![Dashboard Desktop](docs/screenshots/dashboard-desktop.png) | ![Dashboard Mobile](docs/screenshots/dashboard-mobile.png) |
| Doctors (`/doctors`) | ![Doctors Desktop](docs/screenshots/doctors-desktop.png) | ![Doctors Mobile](docs/screenshots/doctors-mobile.png) |
| Doctor Details (`/doctors/[id]`) | ![Doctor Details Desktop](docs/screenshots/doctor-detail-desktop.png) | ![Doctor Details Mobile](docs/screenshots/doctor-detail-mobile.png) |
| Patients (`/patients`) | ![Patients Desktop](docs/screenshots/patients-desktop.png) | ![Patients Mobile](docs/screenshots/patients-mobile.png) |

## Demo Credentials & URLs

- **Live Frontend URL**: https://doctor-tracker-frontend-eight-eta.vercel.app
- **Live Login Page**: https://doctor-tracker-frontend-eight-eta.vercel.app/login
- **Live Backend API URL**: https://doctor-tracker-backend-eoi9.onrender.com/api
- **Local Frontend App**: `http://localhost:3000`
- **Local Login Page**: `http://localhost:3000/login`
- **Demo Admin Email**: `admin@doctortracker.local`
- **Demo Admin Password**: `Admin@12345`

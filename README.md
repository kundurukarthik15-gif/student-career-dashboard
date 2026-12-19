# Student Career Exploration Dashboard

A full-stack dashboard for managing student profiles, academic streams, and career interests with backend-driven search and filtering.

## Demo Video

Watch the walkthrough recording: [docs/demo.mp4](docs/demo.mp4)

## Screenshots

| Desktop Dashboard | Add Student Modal |
| --- | --- |
| ![Dashboard with 6 seed students](docs/screenshots/01-dashboard.png) | ![Empty Add Student modal](docs/screenshots/02-add-form.png) |

| Edit Student Modal | Client Validation Error |
| --- | --- |
| ![Edit Student modal pre-filled](docs/screenshots/03-edit-form.png) | ![Inline validation errors](docs/screenshots/04-validation.png) |

| Filtered Results | Mobile View (390×844) |
| --- | --- |
| ![Filtered student list](docs/screenshots/05-filtered.png) | ![Responsive mobile dashboard](docs/screenshots/06-mobile.png) |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19 + Vite + Tailwind CSS v4 (`@tailwindcss/vite`) |
| Backend | Node.js (ESM) + Express + `pg` (`Pool`) + `cors` + `dotenv` |
| Database | Supabase PostgreSQL |

## Architecture

```text
+-----------------------------------+      /api/*      +-----------------------------+     pg Pool (SSL)     +------------------------+
|  React 19 + Vite + Tailwind v4    | -------------->  |  Node.js + Express API      | --------------------> |  Supabase PostgreSQL   |
|  (http://localhost:5173)          | <--------------  |  (http://localhost:5000)    | <-------------------- |  (public.students)     |
+-----------------------------------+      JSON        +-----------------------------+     SQL Rows          +------------------------+
```

In development, Vite proxies `/api` requests from `:5173` to `:5000` to avoid CORS friction.

## Prerequisites

- Node.js 20+ (and npm)
- A Supabase project

## Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd StudyEvulator
   ```

2. **Create the Supabase project and schema**
   - Create a project in the Supabase Dashboard.
   - Open **SQL Editor → New query** and run [backend/sql/schema.sql](backend/sql/schema.sql).

3. **Optionally load sample data**
   - Run [backend/sql/seed.sql](backend/sql/seed.sql) in the SQL Editor to insert 6 sample students.

4. **Configure backend dependencies and environment**
   ```powershell
   cd backend
   npm install
   copy .env.example .env
   ```
   Open `backend/.env` and set `DATABASE_URL` to your Supabase **Session pooler** connection string (Project Dashboard → **Connect** → **Session pooler**). URL-encode any special characters in the password.

5. **Start the backend server** (port `5000`)
   ```powershell
   npm run dev
   ```
   Verify connectivity at `http://localhost:5000/api/health` (`{"status":"ok","database":"connected"}`).

6. **Install and start the frontend** (port `5173`, in a new terminal)
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`.

## Environment Variables

| Scope | Variable | Default / Example | Description |
| --- | --- | --- | --- |
| Backend (`backend/.env`) | `PORT` | `5000` | Port for the Express server |
| Backend (`backend/.env`) | `DATABASE_URL` | `postgresql://postgres.<ref>:<password>@aws-<region>.pooler.supabase.com:5432/postgres` | Supabase PostgreSQL connection string |
| Backend (`backend/.env`) | `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |
| Backend (`backend/.env`) | `DB_SSL` | `true` | Enables SSL (`rejectUnauthorized: false`) on `pg.Pool` |
| Frontend (`frontend/.env`) | `VITE_API_BASE_URL` | `http://localhost:5000/api` | Optional override; defaults to `/api` (uses Vite proxy in dev) |

## API Endpoints

Base path: `/api` (health check available at `GET /api/health` → `200` connected / `503` disconnected).

| Method | Endpoint | Body | Success | Errors |
| --- | --- | --- | --- | --- |
| `POST` | `/api/students` | `{ name, class_level, stream, interests }` | `201` Created student row | `400` Validation failed, `500` Server error |
| `GET` | `/api/students` | Optional query: `?search=&class=&stream=` | `200` `{ data: [...], meta: { total, filters } }` | `500` Server error |
| `GET` | `/api/students/:id` | — | `200` Student row | `400` Invalid ID, `404` Not found, `500` Server error |
| `PUT` | `/api/students/:id` | `{ name, class_level, stream, interests }` | `200` Updated student row | `400` Invalid ID / Validation failed, `404` Not found, `500` Server error |
| `DELETE` | `/api/students/:id` | — | `204` No Content | `400` Invalid ID, `404` Not found, `500` Server error |

## Database Schema

Table: `public.students` (RLS enabled, `updated_at` maintained by trigger, indexes on `class_level`, `stream`, `interests` GIN, and `created_at desc`).

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `bigint` | `generated always as identity primary key` |
| `name` | `text` | `not null` (API validates trimmed length 1–100) |
| `class_level` | `text` | `not null check (class_level in ('XI', 'XII'))` |
| `stream` | `text` | `not null check (stream in ('Science PCM', 'Science PCB', 'Commerce', 'Arts/Humanities'))` |
| `interests` | `text[]` | `not null default '{}' check (cardinality(interests) >= 1)` (API allows 1–10 items, ≤60 chars each) |
| `created_at` | `timestamptz` | `not null default now()` |
| `updated_at` | `timestamptz` | `not null default now()` |

## Project Structure

```text
StudyEvulator/
├── .gitignore                        # Ignores node_modules, .env files, dist, and logs
├── README.md                         # Project documentation and setup guide
├── docs/
│   ├── CHALLENGES.md                 # Key engineering challenges and solutions
│   ├── demo.mp4                      # Walkthrough demo recording
│   └── screenshots/                  # Desktop, modal, validation, filter, and mobile captures
├── backend/
│   ├── package.json                  # Backend dependencies and ESM scripts
│   ├── .env.example                  # Environment variable template
│   ├── .gitignore                    # Local ignores for node_modules and .env
│   ├── server.js                     # Express app setup, CORS, /api/health, routes, graceful shutdown
│   ├── config/
│   │   └── database.js               # pg Pool configuration and checkConnection() helper
│   ├── controllers/
│   │   └── studentController.js      # Parameterized SQL CRUD handlers and filter builder
│   ├── middleware/
│   │   ├── validateStudent.js        # :id and request body validation middleware
│   │   └── errorHandler.js           # 404 handler and PostgreSQL error mapper
│   ├── routes/
│   │   └── studentRoutes.js          # Express router mounting the 5 /api/students endpoints
│   └── sql/
│       ├── schema.sql                # students table, indexes, trigger, and RLS DDL
│       └── seed.sql                  # 6 sample student records
└── frontend/
    ├── package.json                  # Frontend dependencies and Vite/oxlint scripts
    ├── .env.example                  # Optional VITE_API_BASE_URL override
    ├── vite.config.js                # React + Tailwind v4 plugins and /api dev proxy
    ├── index.html                    # HTML entry point
    └── src/
        ├── index.css                 # Tailwind CSS v4 import
        ├── main.jsx                  # React root mount
        ├── App.jsx                   # Renders Dashboard
        ├── services/
        │   └── studentApi.js         # Centralized fetch wrapper for all API calls
        ├── pages/
        │   └── Dashboard.jsx         # State orchestration, fetch effect, modals, feedback banners
        └── components/
            ├── SearchBar.jsx         # 300ms debounced search input and class/stream filters
            ├── StudentCard.jsx       # Card display for student info, badges, and actions
            ├── StudentList.jsx       # Responsive grid with loading skeletons and empty states
            └── StudentForm.jsx       # Create/edit modal with client validation and error display
```

## Scripts

| Directory | Command | Description |
| --- | --- | --- |
| `backend/` | `npm run dev` | Start Express server with `node --watch server.js` |
| `backend/` | `npm start` | Start Express server with `node server.js` |
| `frontend/` | `npm run dev` | Start Vite dev server on `http://localhost:5173` |
| `frontend/` | `npm run build` | Build production bundle into `frontend/dist/` |
| `frontend/` | `npm run lint` | Run `oxlint` across frontend source files |

## Challenges & Solutions

See [docs/CHALLENGES.md](docs/CHALLENGES.md) for a concise summary of the five main challenges encountered while building this project and how each was solved.

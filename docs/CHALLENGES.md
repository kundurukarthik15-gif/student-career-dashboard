# Challenges & Solutions

Building the Student Career Exploration Dashboard across React, Express, and Supabase PostgreSQL surfaced five practical engineering challenges that shaped the final design.

## 1. Connecting Node/Express to Supabase PostgreSQL

Supabase offers multiple connection modes, and direct connections can fail on IPv4-only networks unless the IPv4 add-on is enabled. Connecting reliably from a persistent Express server required using the **Session pooler** URI (`aws-<region>.pooler.supabase.com:5432`), enabling SSL (`ssl: { rejectUnauthorized: false }` controlled via `DB_SSL=true`), and URL-encoding any special characters in the database password. Building `GET /api/health` first (backed by `checkConnection()`) let us verify connectivity and fail loudly with `503` before writing any CRUD code.

## 2. Layering Client-Side and Server-Side Validation

Good form UX demands immediate inline feedback, while API security demands independent server-side enforcement. We implemented validation in both `StudentForm.jsx` (client) and `validateStudent.js` (Express middleware), backed by PostgreSQL `CHECK` constraints as a final safety net. When testing the 101-character name edge case, the browser form blocked submission client-side before sending a request; testing the same payload directly against `POST /api/students` with `curl` confirmed the backend independently rejects it with `400` and structured `details`.

## 3. Backend-Driven Filtering Instead of Client-Side Filtering

It would be faster to fetch all students once and filter arrays in React, but that approach does not scale and hides query logic from the API. Instead, `GET /api/students` builds parameterized SQL `WHERE` clauses (`$1, $2, ...`) for `?search=` (`ILIKE`), `?class=`, and `?stream=`. Pairing that with a 300ms debounced `SearchBar` kept typing responsive while the browser Network tab confirmed each filter change triggers a fresh backend query returning only matching rows.

## 4. Keeping UI State in Sync After Mutations

Manually inserting, editing, or removing items inside local React state after `POST`/`PUT`/`DELETE` calls can drift from database defaults like `id`, `updated_at`, and ordering. Using a `refreshKey` counter in `Dashboard.jsx`'s fetch effect dependency array ensures every successful mutation re-runs the same single `getStudents()` path with active filters applied, eliminating duplicated fetch logic and keeping the UI authoritative with Supabase.

## 5. Transient Supabase pooler timeout

During browser testing, one `POST /api/students` hit a connection timeout from the Supabase pooler (serverless Postgres can drop idle connections between request bursts). The centralized error handler caught it and returned `{"error":"Internal server error"}`. The failing `POST` returned a clean `500` with no stack trace leaked, and subsequent requests to the API worked normally once the pooler reconnected — no data was lost and no crash occurred. In production I would add bounded retry with backoff on transient connection errors to handle this without surfacing a `500` at all.

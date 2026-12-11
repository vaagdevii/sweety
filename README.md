# Sweety – Blood Glucose Tracker

Sweety lets a person with diabetes log up to **four blood glucose readings a day** (Morning fasting, After breakfast, After lunch, After dinner) and see **daily, month-to-date and monthly reports**, explained in plain words. Patients can share their reports with their doctor, who gets a read-only view.

**Live demo:** https://sweety-tau.vercel.app (free hosting: the first load can take up to a minute while the server wakes up)

**Stack:** React 19 + Vite · Node.js + Express 5 · PostgreSQL · Redis + BullMQ (optional) · Docker

> **Try it:** after seeding, open the login page and pick a demo card. **Patient**: Asha Verma (`demo@sweety.app` / `Demo@1234`); **Doctor**: Dr. Meera Iyer (`doctor@sweety.app` / `Doctor@1234`). Each card signs you in with one click.

---

## Contents
- [Features](#features)
- [Quick start (local)](#quick-start-local)
- [Quick start (Docker)](#quick-start-docker)
- [Deploy (free tier)](#deploy-free-tier)
- [Scripts](#scripts)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [API](#api)
- [Database, indexing and performance](#database-indexing-and-performance)
- [Testing](#testing)
- [Notes: assumptions and what I'd improve](#notes)

---

## Features

**Required**
- Sign up and log in. Passwords are hashed with **bcrypt** and sessions use a **JWT**. Every query is scoped to the signed-in user, so nobody can read or change someone else's readings (they get a 404).
- Add, view, edit and delete readings, with every validation message exactly as specified:

  | Rule | Message |
  |---|---|
  | Value is required | Please enter a glucose value. |
  | Whole number 40–600 | Value must be between 40 and 600 mg/dl. |
  | One reading per slot per day | You already have an After lunch reading for this date. |
  | At most 4 readings per day | You can add only 4 readings per day. |
  | No future dates | Date cannot be in the future. |

  Rules are checked in the browser (instant feedback), in the API (the source of truth), and by database constraints (safe even if two requests race).
- Reports for a selected date: **Daily**, **Month-to-date** and **Monthly** (the whole previous month). Each shows highest, lowest, average (1 decimal) and count, with a friendly empty state. The daily report lists each reading with its slot.

**Reports designed for patients, not analysts.** The Reports page explains itself in plain words and pictures:
1. **The day as a story:** a verdict ("Great day!", "Watch for lows"), one or two sentences ("3 of 4 readings were in the target range. Highest was 260 mg/dl after dinner."), and the day drawn as a sunrise → night timeline of the four readings.
2. **This month vs last month:** a speedometer gauge for each average (low · target · high zones) and a comparison sentence ("21.1 mg/dl lower than last month").
3. **Your month in colours:** a calendar where each day is tinted by its average, with one dot per reading; tap a day to open it.
4. **Your month at a glance:** one line of daily averages over coloured zones. If the line stays in the green, the month went well; the best and worst days are labelled.
5. **Time in range:** a donut showing the share of the month's readings that were low, in range or high.
6. **Good to know:** articles from **MedlinePlus** (U.S. National Library of Medicine, free public API), chosen from the month's readings: lows → *Know the signs of low blood sugar*; highs → *high blood sugar*; each with the official summary, the symptoms to watch for, and a link to the full page.

**Bonus (all implemented)**
- **Pagination:** `GET /api/readings?page=1&limit=20` returns `{ data, meta: { page, limit, total, pages } }`; the History page pages through it.
- **Charts:** a **line chart** of each day's average across the month (Recharts), drawn over coloured zones (amber low · green target · red high) with the highest and lowest days labelled and a plain headline ("In the green on 8 of 10 days"), plus a colour calendar, speedometer gauges and a time-in-range donut. Recharts is lazy-loaded, so only the Reports page downloads it.
- **Docker:** `docker-compose.yml` starts PostgreSQL, Redis, the API, the reminder worker and the web app (nginx).
- **Frontend tests:** React Testing Library tests for the reading form.
- **Redis caching:** report results are cached and invalidated whenever a reading changes.
- **BullMQ background job:** a daily 20:00 job logs every patient with fewer than 4 readings that day.
- **Doctor role:** patients share their reports with a doctor from the **Care team** page by entering the doctor's email, and can remove access at any time. Doctors see a list of the patients who shared with them and read-only reports for each.

**UX details**
- The 4-slot board makes the "one per slot" rule visible: logged slots show the value, a band label and a range bar; open slots invite you to log one; taken slots are disabled in the form.
- A live **Low / In range / High** preview as you type a value.
- Delete with **Undo**, skeleton loading states, friendly empty and error states, toasts.
- Responsive and tested at 320px and 375px phone widths: sidebar on desktop; top bar, bottom tabs and bottom-sheet dialogs on phones; History becomes a tappable list (tap a reading to edit or delete it); 16px inputs so iPhones don't zoom; no sideways scrolling on any screen.
- Keyboard accessible (focus-trapped dialog, visible focus, labelled controls). Colour is never the only signal (bands always have text). Respects "reduce motion".
- The login page has one-click **Patient** and **Doctor** demo cards.

---

## Quick start (local)

**Requirements:** Node.js **22.12+** (24 LTS recommended, see `.nvmrc`) and PostgreSQL 14+. Redis is optional.

```bash
# 1. Create a database user and two databases (app + tests), in psql as a superuser:
#    CREATE ROLE sweety LOGIN PASSWORD 'change_me' CREATEDB;
#    CREATE DATABASE sweety OWNER sweety;
#    CREATE DATABASE sweety_test OWNER sweety;

# 2. API
cd server
cp .env.example .env          # set DATABASE_URL, TEST_DATABASE_URL and JWT_SECRET
npm install
npm run migrate               # create tables (safe to re-run)
npm run seed                  # demo patients + doctor (safe to re-run)
npm run dev                   # http://localhost:4000

# 3. Web app (second terminal)
cd client
npm install
npm run dev                   # http://localhost:5173
```

Without Redis, set `REDIS_URL=` (empty): the app works normally, just without the report cache, and the reminder worker is not started.
To run Redis only: `docker compose up redis`, then set `REDIS_URL=redis://localhost:6379` and run `npm run worker` in `server/`.

## Quick start (Docker)

```bash
docker compose up --build                       # web app on http://localhost:8080
docker compose exec api node src/db/seed.js     # load the demo data
```

Migrations run automatically when the API container starts. PostgreSQL is exposed on host port **5433** so it never clashes with a local install.

## Deploy (free tier)

Web app on **Vercel**, API on **Render** (`render.yaml`), PostgreSQL on **Neon**. Redis is optional and left out.

1. **Neon:** create a project and copy its connection string. Then, from `server/`, create the tables and demo data:
   `DATABASE_URL="<neon url>" npm run migrate` and `DATABASE_URL="<neon url>" npm run seed`
2. **Render:** New → Blueprint → this repo. Set `DATABASE_URL` (Neon) and `CLIENT_ORIGIN` (your Vercel URL). `JWT_SECRET` is generated, migrations run on every deploy and `/api/health` is the health check.
3. **Vercel:** import the repo with root directory `client` and set `VITE_API_URL=https://<render-service>.onrender.com/api`. `client/vercel.json` handles SPA routes and asset caching.

The API runs in Render's **Singapore** region, next to the Neon database (AWS Singapore), so each query stays in one data centre. The free Render service sleeps when idle; the app shows a "Waking up the demo server…" notice and waits up to a minute instead of failing. To keep it awake, point a free uptime monitor at `/api/ping` (it doesn't touch the database, so Neon can still sleep).

## Scripts

| Where | Command | What it does |
|---|---|---|
| server | `npm run dev` / `npm start` | Run the API (with / without auto-reload) |
| server | `npm run migrate` | Apply pending SQL migrations |
| server | `npm run seed` | Recreate the demo accounts and readings |
| server | `npm run worker` | Start the BullMQ reminder worker (needs Redis) |
| server | `npm test` | Unit + API tests (uses `TEST_DATABASE_URL`) |
| client | `npm run dev` / `npm run build` | Dev server / production build |
| client | `npm test` | Vitest + React Testing Library |
| client | `npm run lint` | oxlint |

## Environment variables

`server/.env` (see [`server/.env.example`](server/.env.example)):

| Variable | Required | Example / default | Purpose |
|---|---|---|---|
| `DATABASE_URL` | yes | `postgres://sweety:…@localhost:5432/sweety` | App database |
| `TEST_DATABASE_URL` | for tests | `postgres://sweety:…@localhost:5432/sweety_test` | Wiped and rebuilt by the test run |
| `JWT_SECRET` | yes | 16+ random characters | Signs login tokens |
| `JWT_EXPIRES_IN` | no | `7d` | Token lifetime |
| `BCRYPT_ROUNDS` | no | `10` | Password hashing cost |
| `APP_TIMEZONE` | no | `Asia/Kolkata` | Defines "today" for the future-date rule, reports and the reminder job |
| `REDIS_URL` | no | `redis://localhost:6379` | Enables the report cache and the worker |
| `PORT` | no | `4000` | API port |
| `CLIENT_ORIGIN` | no | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `TRUST_PROXY` | no | `0` | Proxies in front of the API (`1` on Render / behind nginx) so rate limiting sees real IPs |

`client/.env` (optional, see [`client/.env.example`](client/.env.example)): `VITE_API_URL`, the API base URL. Leave it unset in development and Docker.

The server validates its configuration at start-up and stops with a clear message if anything is missing.

## Project structure

```
sweety/
├── server/
│   ├── src/
│   │   ├── config/        env (validated with zod), pg pool
│   │   ├── db/            migrations/*.sql, migrate.js, seed.js
│   │   ├── modules/       auth · readings · reports · sharing · doctor · learn (MedlinePlus)
│   │   │                  each: routes → controller → service → repository (SQL)
│   │   ├── middleware/    auth (JWT + roles), validate (zod), error handler
│   │   ├── cache/         Redis client, versioned per-user report cache, shared content cache
│   │   ├── jobs/          BullMQ worker + idempotent reminder job
│   │   ├── utils/         AppError, dates, slots, glucose bands, logger
│   │   ├── app.js         builds the Express app (used by tests)
│   │   └── server.js      starts it, with graceful shutdown
│   └── tests/             unit/ and integration/ (Jest + Supertest)
├── client/
│   └── src/
│       ├── api/           axios client + every endpoint in one file
│       ├── components/ui/ Button, Field, Modal, DateNav, BandPill, EmptyState…
│       ├── features/      auth · readings · reports · sharing · doctor (pages + their parts)
│       ├── layout/        AppShell (sidebar / mobile tabs), route guards
│       └── lib/           slots + bands, date helpers, validation schemas
└── docker-compose.yml
```

**Layering rule:** routes only wire middleware, controllers translate HTTP, services hold business rules, and repositories hold all SQL. Services never see `req`/`res`, and controllers never see SQL.

## API

All responses are JSON. Errors are always `{ "error": { "message", "field?", "fields?" } }`, where `fields` maps each invalid field to its message so the UI can show errors inline.

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | `{ name, email, password }` → `{ user, token }` |
| POST | `/api/auth/login` | – | `{ email, password }` → `{ user, token }` |
| GET | `/api/auth/me` | any | Current user |
| GET | `/api/readings?page&limit&date&from&to` | patient | Paginated list, newest first |
| POST | `/api/readings` | patient | `{ date: 'YYYY-MM-DD', slot, value }` |
| GET / PATCH / DELETE | `/api/readings/:id` | patient | One of your readings |
| GET | `/api/reports?date=` | patient | Daily, month-to-date and monthly reports (default: today) |
| GET | `/api/reports/trend?month=YYYY-MM` | patient | Chart points + low / in-range / high counts |
| GET | `/api/learn/:topic` | any | `low` · `high` · `glucose`: a MedlinePlus article card, or `null` if MedlinePlus is unreachable |
| GET | `/api/sharing` | patient | Doctors who can see my reports |
| POST | `/api/sharing` | patient | `{ email }`: share my reports with that doctor (read-only) |
| DELETE | `/api/sharing/:doctorId` | patient | Stop sharing with that doctor |
| GET | `/api/doctor/patients` | doctor | Patients who shared with me, with their latest reading |
| GET | `/api/doctor/patients/:id/reports?date=` | doctor | Read-only reports for a patient who shared with you |
| GET | `/api/doctor/patients/:id/trend?month=` | doctor | Read-only trend |
| GET | `/api/health` | – | Liveness + DB check |

Slots: `morning_fasting`, `after_breakfast`, `after_lunch`, `after_dinner`.

## Database, indexing and performance

```
users            id · name · email · password_hash · role (patient|doctor) · created_at
                 UNIQUE INDEX ON lower(email)               case-insensitive login + uniqueness
readings         id · user_id → users · reading_date DATE · slot ENUM · value_mgdl SMALLINT
                 CHECK (value_mgdl BETWEEN 40 AND 600)
                 UNIQUE (user_id, reading_date, slot)       the rule AND the main index
doctor_patients  (doctor_id, patient_id) PRIMARY KEY + INDEX (patient_id) · created_at (when the patient shared)
reminder_logs    UNIQUE (user_id, log_date)                 makes the job idempotent
```

- **One index, many jobs.** `UNIQUE (user_id, reading_date, slot)` enforces "one reading per slot per day". Because `user_id, reading_date` lead the index, it also serves every per-user lookup: a day's readings, date ranges, reports and pagination (scanned backwards for newest-first). Adding a separate `(user_id, reading_date)` index would duplicate it and slow every write.
- **All three reports in one query.** One index range scan covers [start of last month … selected date]; `FILTER` clauses split those rows into the daily, month-to-date and monthly aggregates. Averages use `ROUND(AVG(..), 1)` in SQL.
  ```
  Index Scan using readings_user_date_slot_key on readings
    Index Cond: ((user_id = 1) AND (reading_date >= '2026-11-01') AND (reading_date <= '2026-12-10'))
  ```
  (With the small seed data PostgreSQL may prefer a sequential scan, which is correct for a few hundred rows; the plan above is what it uses as the table grows.)
- **Pagination in one round trip:** `COUNT(*) OVER()` returns the total with the page rows.
- **Day rules in one query:** the count for the day and "is this slot taken?" come from a single indexed `SELECT`.
- **Redis cache with O(1) invalidation:** keys look like `report:{userId}:v{version}:…`; any reading change does `INCR` on the user's version, so all their cached reports are bypassed at once without scanning keys. Redis failures are swallowed, and the app falls back to the database.
- **Bulk seed:** readings are inserted with a single `INSERT … SELECT * FROM unnest(…)`.
- **External content is fetched server-side and cached for 24 h** (Redis, or memory without it), with a 6-second timeout. MedlinePlus HTML is converted to plain text on the server, so the browser never renders third-party markup; if MedlinePlus is down the card is simply hidden.
- **Dates are strings end to end** (`'YYYY-MM-DD'`, with the pg DATE parser overridden), so no time-zone conversion can shift a reading to another day. "Today" is computed in `APP_TIMEZONE`.
- **Client:** every page is code-split, Recharts loads only with the month chart, TanStack Query caches server data and refetches only what a change invalidates, and static assets are served with long-lived cache headers by nginx.
- **Security:** helmet headers, CORS limited to the client origin, a 10 kB JSON body limit, rate-limited auth endpoints, parameterised SQL only, a timing-safe login (an unknown email costs the same bcrypt time), and secrets redacted from logs.

## Testing

```bash
cd server && npm test     # 72 tests: dates, validation, cache, auth, readings, reports, MedlinePlus parsing, sharing, doctor, reminder job
cd client && npm test     # 24 tests: reading form (React Testing Library), plain-language report wording, bands, dates
```

Server tests run against `TEST_DATABASE_URL`, which is rebuilt from the migrations before each run. They cover every validation message, data isolation between users, report maths and rounding (including January and leap years), cache invalidation, sharing and revoking access, doctor access rules, MedlinePlus parsing (and what happens when it is offline), and running the reminder job twice without duplicates.

## Notes

**Assumptions**
- "Today" (for the future-date rule and default report date) is computed in `APP_TIMEZONE` (`Asia/Kolkata`), not UTC, so a reading made late in the evening isn't treated as tomorrow.
- With exactly four slots and one reading per slot, the 4-per-day limit can only be reached by filling every slot. The API still checks it explicitly, before the slot check, so a fifth attempt gets the clearer "only 4 readings per day" message.
- "Monthly" is the whole previous calendar month relative to the selected date (selecting 15 Jan shows 1–31 Dec).
- Reports cannot be requested for a future date.
- The Low (< 70) / In range (70–180) / High (> 180) bands are common reference values used only for colour-coding and time-in-range. They are not medical advice, and the app says so.
- Doctor accounts are created by an admin (the seed script) rather than through public sign-up, which always creates a patient account. The **patient** decides who sees their data: sharing is done by the patient, not the doctor, so no one can add themselves to a patient's care team. Links live in `doctor_patients`.
- Editing a reading may change its value, slot or date; the same rules apply, excluding the reading being edited.
- "Good to know" content comes from MedlinePlus (U.S. National Library of Medicine) and is credited and linked on every card.

**What I'd improve with more time**
- Refresh tokens in an httpOnly cookie instead of a token in `localStorage`.
- Invitation emails for sharing (so a doctor without an account can be invited), and real reminder delivery (email or push) instead of a log.
- End-to-end tests (Playwright) and CI running both test suites and the Docker build on every push.
- Dark mode, CSV/PDF export of reports, and an optional note per reading (meal, medication).
- Keyset pagination for very long histories, and partitioning `readings` by month at large scale.

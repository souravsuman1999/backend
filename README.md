# Gyanone MBA – Backend

AI-powered MBA admission platform API. Built with **Node.js**, **Express**, **TypeScript**, **Prisma**, and **PostgreSQL**.

## Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Language:** TypeScript
- **ORM:** Prisma
- **Database:** PostgreSQL
- **Auth:** JWT (access + refresh tokens)
- **AI:** Google Gemini API
- **Payments:** Razorpay

## Architecture

- **MVC + Service layer:** Controllers → Services → Prisma
- **Modular structure:** One folder per domain (auth, students, schools, applications, etc.)
- **Role-based access:** Admin, Consultant, Student
- **Validation:** express-validator + custom middleware
- **Errors:** Centralized `AppError` and `errorHandler` middleware

## Project Structure

```
backend/
├── prisma/
│   └── schema.prisma       # DB models and enums
├── src/
│   ├── config/             # App config from env
│   ├── errors/             # AppError, ValidationError, etc.
│   ├── lib/                # Prisma client
│   ├── middlewares/        # auth, RBAC, validate, errorHandler
│   ├── modules/            # Feature modules
│   │   ├── auth/
│   │   ├── student/
│   │   ├── consultant/
│   │   ├── school/
│   │   ├── application/
│   │   ├── essay/
│   │   ├── resume/
│   │   ├── interview/
│   │   ├── messaging/
│   │   ├── payment/
│   │   ├── knowledge/
│   │   └── notification/
│   ├── services/          # Shared services
│   │   ├── ai/             # Gemini
│   │   └── payment/        # Razorpay
│   ├── types/              # Shared types
│   ├── utils/              # asyncHandler, pagination
│   ├── app.ts              # Express app and routes
│   └── server.ts           # Start server
├── .env.example
├── package.json
└── tsconfig.json
```

## Setup

1. **Install dependencies**

   ```bash
   cd backend && npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set:

   - `DATABASE_URL` – PostgreSQL connection string
   - `JWT_SECRET`, `JWT_REFRESH_SECRET` – Min 32 chars
   - `GEMINI_API_KEY` – For essay feedback and interview prep
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - `FRONTEND_URL` – For CORS (e.g. `http://localhost:3000`)

3. **Database**

   ```bash
   npm run db:generate
   npm run db:push    # or npm run db:migrate for migrations
   ```

4. **Run**

   ```bash
   npm run dev    # tsx watch
   npm run build && npm start
   ```

## API Overview

Base path: `/api/v1` (configurable via `API_PREFIX`).

| Module       | Path            | Description                    |
|-------------|-----------------|--------------------------------|
| Auth        | `/auth`         | Register, login, refresh, me, logout |
| Students    | `/students`     | Profile, list, assign consultant    |
| Consultants | `/consultants`  | Profile, list (admin)               |
| Schools     | `/schools`      | CRUD (admin), list, get by id       |
| Applications | `/applications` | CRUD, list by student, status       |
| Essays      | `/essays`       | CRUD, AI feedback                   |
| Resumes     | `/resumes`      | Upload, list, set primary          |
| Interviews  | `/interviews`   | Prep, AI prep, feedback             |
| Messages    | `/messages`     | Inbox, sent, send, mark read        |
| Payments    | `/payments`     | Create order, verify, list          |
| Knowledge   | `/knowledge`    | Articles (library)                  |
| Notifications | `/notifications` | List, mark read                  |

**Webhook:** `POST /webhooks/razorpay` (raw body; no API prefix).

**Health:** `GET /health`.

## Authentication

- **Login/Register:** Returns `accessToken`, `refreshToken`, `expiresIn`, and user summary.
- **Protected routes:** Send `Authorization: Bearer <accessToken>`.
- **Refresh:** `POST /api/v1/auth/refresh` with body `{ "refreshToken": "..." }` or header `X-Refresh-Token`.

## Roles

- **Admin:** Full access; manage schools, consultants, students.
- **Consultant:** Own profile, assigned students, applications, essays, interviews, messages.
- **Student:** Own profile, applications, essays, resumes, interviews, messages, payments, knowledge, notifications.

## Scripts

- `npm run dev` – Development with watch
- `npm run build` – Compile TypeScript
- `npm run start` – Run compiled app
- `npm run db:generate` – Generate Prisma client
- `npm run db:push` – Push schema (no migration files)
- `npm run db:migrate` – Run migrations
- `npm run db:studio` – Open Prisma Studio

## Deploy on Render (Supabase Postgres)

### Required environment variables

In **Render → Your Service → Environment**, set:

| Variable        | Required | Notes |
|-----------------|----------|--------|
| `DATABASE_URL`  | Yes      | `postgresql://postgres:PASSWORD@db.xxxx.supabase.co:5432/postgres?sslmode=require` (Supabase; **must** include `?sslmode=require`) |
| `DIRECT_URL`    | Yes      | Same value as `DATABASE_URL` (Prisma schema requires it for migrations) |
| `JWT_SECRET`    | Yes      | Min 16 characters (recommend 32+). App fails to start in production if missing. |
| `NODE_ENV`      | —        | Set to `production` on Render |
| `PORT`          | —        | Render sets this automatically; default in code is `4000` |

Replace `PASSWORD` with your Supabase DB password. If the password contains `@`, URL-encode it as `%40`.

### Build & start (Render)

- **Build command:** `npm run build` (runs `prisma generate && tsc`)
- **Start command:** `npm start` (runs `node dist/server.js`)

### Auth endpoints (no auth required)

- `POST /api/v1/auth/signup` — body: `{ email, password, name, role: "student" | "consultant" }`
- `POST /api/v1/auth/login` — body: `{ email, password }`

See `.env.example` for all optional variables (Gemini, Razorpay, etc.).

## Production Notes

- Set `NODE_ENV=production`.
- Use strong `JWT_SECRET` and `JWT_REFRESH_SECRET`.
- Configure CORS `FRONTEND_URL` for your frontend origin.
- Run migrations with `db:migrate` and use connection pooling if needed.
- Ensure Razorpay webhook URL is set to `https://your-api/webhooks/razorpay` and secret matches `RAZORPAY_WEBHOOK_SECRET`.

# FirstGear Driving School Management System

A full-stack web application built for **FirstGear Driving School (Pune)** to replace manual phone logs, whiteboard timetables, paper files, and ad-hoc fee tracking with one unified platform — guiding a learner **from their first enquiry call to driving away with a permanent RTO driving licence**.

---

## Table of Contents

1. [Roles & Access Workflow](#roles--access-workflow)
2. [Core Modules & Features](#core-modules--features)
3. [Implemented Business Rules](#implemented-business-rules)
4. [Tech Stack](#tech-stack)
5. [Project Structure](#project-structure)
6. [Getting Started](#getting-started)
   - [Option A: Frontend Full-Feature Demo (Mock Mode — Recommended for Quick Evaluation)](#option-a-frontend-full-feature-demo-mock-mode--recommended-for-quick-evaluation)
   - [Option B: Running the FastAPI Backend + PostgreSQL Database](#option-b-running-the-fastapi-backend--postgresql-database)
7. [Demo Accounts (Mock Mode)](#demo-accounts-mock-mode)
8. [Documentation & API Contract](#documentation--api-contract)

---

## Roles & Access Workflow

The system supports **three authenticated roles**, plus a public landing page (`/`) and a read-only parent progress share view (`/p/:token`):

| Role | Registration & Onboarding | Workspace Capabilities |
|---|---|---|
| **Public Visitor** | No login required | Browse courses & licence roadmap on `/`, submit enquiries (`PublicEnquiryForm`). |
| **Student** | Public `/signup` → sign in → `/complete-profile` (`LearnerProfileForm`) | Book/move/cancel own lessons, track skill progress, share parent link (`/p/:token`), take RTO mock tests, monitor LL/DL dates, view bills & download GST PDF receipts. |
| **Instructor** | Public `/signup` → sign in → `/complete-profile` (`InstructorProfileForm`) → `/pending-approval` until approved by Admin | View daily lesson timeline, complete lessons with 1–5 skill feedback, inspect learner progress, report vehicle breakdowns, view monthly pay & request leave. |
| **Admin** | Pre-seeded staff/admin accounts (no public admin sign-up) | Manage enquiries & trials, 5-step learner enrollment with e-signature, clash-free timetable & lesson reassignment, approve/reject instructors & payroll, fleet/documents/breakdowns/fines, GST invoices & dues, reports (CSV/print), and settings. |

---

## Core Modules & Features

- **Public Homepage (`/`)**: Editorial landing page detailing courses, transparent fee structure, licence journey (`Enquiry` → `Permanent Licence`), FAQ, contact details (`hellofirstgradee@gmail.com`), and an enquiry form modal/section.
- **Role Dashboards (`/dashboard`)**:
  - **Admin**: Operational KPIs, *"Today Needs Attention"* alert list (instructors on leave, broken-down vehicles, expiring Learner's Licences & vehicle papers), today's schedule, revenue-by-course chart, enquiry conversion funnel, plus **Reports**, **Notifications**, and **Settings** tabs.
  - **Instructor**: Today's lesson timeline (tap-to-call, pickup address), quick skill feedback, breakdown reporting, estimated monthly pay, and upcoming student RTO tests.
  - **Student**: Lesson progress bar, upcoming lesson actions (move/cancel with late-cancel warning), licence eligibility countdown, mock test readiness badge, fee balance, and recent feedback.
- **Enquiries, Learners & Licences (`/learners`, `/learners/:id`)**:
  - **Enquiries & Trials**: Fixed-size Kanban board (`New`, `Contacted`, `Follow-up`, `Converted`, `Closed`) + Table view, phone-call quick log, and 1-click conversion to enrollment.
  - **5-Step Enrollment Wizard (`EnrollWizard`)**: Personal/guardian details → course & preferences (pickup, woman instructor) → documents (`FileUpload`) → GST payment plan → phone/touch e-signature (`SignaturePad`).
  - **Licence Pipeline & RTO Tests**: Kanban tracking from `Enrolled` to `Passed`/`Failed` with automatic 30-day DL eligibility and 6-month LL expiry enforcement.
  - **Practice Tests**: 30+ seeded questions across Road Signs (with custom SVG traffic signs), Traffic Rules, and Mixed Mock Tests with score history charts and readiness tracking.
- **Courses (`/courses`)**: Four Pune training packages (*Two-Wheeler*, *Car Learner*, *Car + Licence*, *Refresher*) with role-aware enrollment/price management.
- **Lessons & Clash-Free Scheduling (`/lessons`)**: Interactive 15-minute timetable grid (`06:00–20:00`), smart `SlotPicker` filtering by instructor shift, leave, vehicle type, and woman-instructor preference, plus list view and skill feedback.
- **Instructors & Payroll (`/instructors`, `/instructors/:id`)**: Instructor roster, **Pending Approvals** queue (approve/reject with reason), leave calendar & affected-lesson reassignment (`ReassignLessons`), and monthly payroll calculation.
- **Fleet Management (`/vehicles`, `/vehicles/:id`)**: Cars & scooters inventory, paper expiry countdowns (Insurance, PUC, RC, Fitness, Permit), service history, fuel logs, breakdown reporting with lesson reassignment, and traffic fine auto-matching to active lessons.
- **Payments, GST Invoices & PDF Receipts (`/payments`)**: Payment logging (`UPI`, `Cash`, `Card`, Razorpay test checkout flow), itemized GST invoices, dues tracking, printable receipts (`ReceiptView`), and downloadable/inline-previewable PDF receipts.

---

## Implemented Business Rules

Centralized in `frontend/src/services/rules.js` and `frontend/src/services/scheduling.js`:

- **Operating Hours & Shifts**: `06:00–20:00` IST (`Morning`: `06:00–13:00`, `Evening`: `13:00–20:00`).
- **Lesson Durations**: Scooter `30 min` · Car `45 min` · Refresher `60 min`.
- **Double-Booking Prevention**: Blocks overlapping instructor or vehicle bookings and excludes vehicles under maintenance/breakdown or instructors on leave.
- **Late Cancellation**: Cancelling `< 3 hours` before lesson start marks the lesson as late-cancelled and still deducts from course balance.
- **RTO Licence Dates**: Driving Licence (DL) test blocked until `>= 30 days` after Learner's Licence (LL) issue; LL expires `6 months` after issue with alerts at `30`, `15`, and `7` days prior.
- **Test Readiness**: Learner is marked ready when the last 3 practice test attempts all score `>= 80%`.
- **Tax & Money Formatting**: Calculated in integer **paise** (`services/format.js`) and formatted in `INR`; configurable `18%` GST applies to tuition fees while government licence fees are itemized separately with `0%` GST.

---

## Tech Stack

### Frontend (`frontend/`)
- **Core**: React 19, Vite 8, JavaScript (`.jsx`), React Router v7
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`, editorial warm-paper & crimson `#A52A2A` palette in `src/index.css`)
- **Forms & Validation**: `react-hook-form`, `zod`, `@hookform/resolvers`
- **Data, Charts & Utilities**: `axios`, `recharts`, `lucide-react`, `date-fns`, `react-hot-toast`, `react-signature-canvas`

### Backend (`backend/`)
- **Framework**: FastAPI (`0.162.5`), Uvicorn (`0.54.0`), Starlette
- **Database & Migrations**: PostgreSQL (`psycopg2-binary`), SQLAlchemy 2.0, Alembic
- **Auth, Validation & PDFs**: PyJWT, `pwdlib[argon2]`, Pydantic v2, `pydantic-settings`, `python-multipart`, `email-validator`, ReportLab (server-side GST receipt PDFs)

---

## Project Structure

```text
Driving-School-Management-System/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/               # SVG illustrations, logo, and road signs
│   │   ├── components/
│   │   │   ├── common/           # Reusable UI primitives, forms, wizards, charts, KanbanBoard
│   │   │   ├── dashboard/        # AdminDashboard, InstructorDashboard, StudentDashboard, Reports, Settings
│   │   │   └── layout/           # AppLayout, Sidebar, Topbar, AuthLayout, guards, PublicNavbar/Footer
│   │   ├── context/              # AuthContext, NotificationContext
│   │   ├── hooks/                # useAuth, useFetch, useMutation, useLookups, useTabParam, etc.
│   │   ├── mocks/                # db.js (localStorage seed) + 16 module mock handlers + PDF generator
│   │   ├── pages/                # Home, SignIn, SignUp, Dashboard, Learners, Courses, Instructors, Lessons, Vehicles, Payments
│   │   ├── services/             # api.js, rules.js, roles.js, scheduling.js, validators.js, format.js, csv.js, constants.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── alembic/                  # Database schema migrations
│   ├── app/
│   │   ├── core/                 # Config, security (JWT + Argon2), dependencies
│   │   ├── database/             # SQLAlchemy engine & session setup
│   │   ├── models/               # 14 SQLAlchemy ORM models
│   │   ├── routes/               # FastAPI route modules (/api/v1/*)
│   │   ├── schemas/              # Pydantic request/response schemas
│   │   └── utils/                # Receipt PDF rendering & helpers
│   ├── seed_admin.py             # Interactive CLI to seed an admin user
│   ├── seed_courses.py           # Idempotent script to seed the 4 courses
│   ├── requirements.txt
│   └── Dockerfile
├── docs/
│   ├── API_CONTRACT.md
│   └── DEVELOPMENT_AGREEMENT.md
└── README.md
```

---

## Getting Started

### Option A: Frontend Full-Feature Demo (Mock Mode — Recommended for Quick Evaluation)

Every workflow, role, chart, mock test, Kanban board, and PDF receipt runs end-to-end with `localStorage` persistence (no database required):

1. Navigate to `frontend/` and create `.env`:
   ```env
   VITE_API_URL=http://localhost:8002/api/v1
   VITE_USE_MOCKS=true
   ```
2. Install dependencies and start Vite:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173/` in your browser.
   *(To reset demo data at any time, go to **Dashboard → Settings → Reset Demo Data** as Admin, or clear `localStorage`.)*

---

### Option B: Running the FastAPI Backend + PostgreSQL Database

1. **Create a PostgreSQL database** (e.g., `driving_school_db`).
2. **Configure `backend/.env`** (based on `backend/.env.example`):
   ```env
   APP_NAME=Driving School Management System
   DATABASE_URL=postgresql+psycopg2://postgres:<URL_ENCODED_PASSWORD>@localhost:5432/driving_school_db
   FRONTEND_URL=http://localhost:5173
   JWT_SECRET_KEY=<your-secret-key>
   JWT_ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=60
   ```
   > **Tip:** If your PostgreSQL password contains special characters like `@`, percent-encode `@` as `%40` in `DATABASE_URL` (e.g., `pass%40word@localhost:5432/...`). Adjust `5432` if your local PostgreSQL instance listens on a custom port (such as `5434`).
3. **Create a virtual environment & install dependencies** (Python `>= 3.10`; note `pwdlib[argon2]==0.3.1` if using Python `3.10` instead of `0.4.2`):
   ```powershell
   cd backend
   python -m venv venv
   .\venv\Scripts\python.exe -m pip install -r requirements.txt
   ```
4. **Run database migrations and seed data**:
   ```powershell
   .\venv\Scripts\python.exe -m alembic upgrade head
   .\venv\Scripts\python.exe seed_courses.py
   .\venv\Scripts\python.exe seed_admin.py
   ```
5. **Start the FastAPI server**:
   ```powershell
   .\venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8002 --reload
   ```
   Swagger API docs will be available at `http://localhost:8002/docs`.
6. **Connect the frontend**: Set `VITE_USE_MOCKS=false` and `VITE_API_URL=http://localhost:8002/api/v1` in `frontend/.env`, then run `npm run dev` in `frontend/`.

---

## Demo Accounts (Mock Mode)

Use these pre-seeded credentials on `/signin` when `VITE_USE_MOCKS=true`:

| Role | Email | Password | State |
|---|---|---|---|
| **Admin** | `admin@firstgear.in` | `admin123` | Active Admin (`Neha Deshpande`) |
| **Instructor** | `instructor@firstgear.in` | `instructor123` | Approved Instructor (`Rajesh Shinde`) |
| **Instructor (Woman)** | `priya@firstgear.in` | `instructor123` | Approved Instructor (`Priya Deshmukh`) |
| **Instructor (Pending)** | `newinstructor@firstgear.in` | `instructor123` | Profile submitted, awaiting Admin approval |
| **Student** | `student@firstgear.in` | `student123` | Enrolled Student (`Aarav Kulkarni`, Car + Licence) |
| **Student (New)** | `newstudent@firstgear.in` | `student123` | Account created, tests `/complete-profile` flow |

---

## Documentation & API Contract

- [API Contract](docs/API_CONTRACT.md) — Endpoint specifications, request/response payloads, and error formats.
- [Development Agreement](docs/DEVELOPMENT_AGREEMENT.md) — Naming conventions (`snake_case` JSON, plural routes, pagination, error handling).
- **Frontend quality checks** (`frontend/`):
  ```powershell
  npm run lint
  npm run build
  ```

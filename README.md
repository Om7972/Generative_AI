# MediGuide AI

MediGuide AI is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) medication safety and personal health tracking platform. It solves the practical problem of fragmented prescription management—helping patients maintain an organized medication schedule, log daily adherence streaks, detect potential drug-to-drug or condition interactions, simulate 24-hour regimen effects, and scan medical documents into structured records.

> **Disclaimer:** AI-generated insights and summaries are informational only and are not a substitute for professional medical advice, diagnosis, or treatment from a qualified clinician or pharmacist.

---

## Live Demo Walkthrough

![MediGuide AI End-to-End Demo](docs/demo/mediguide-demo.gif)

**Quick Demo Credentials (seeded via `server/seed.js`):**
- **Username:** `testuser`
- **Password:** `password123`

---

## Features and Functionality

1. **JWT Authentication & Security**
   - Account registration (`POST /api/auth/register`), login (`POST /api/auth/login`), token refresh (`POST /api/auth/refresh`), and authenticated profile lookup (`GET /api/auth/me`).
   - Passwords hashed with `bcryptjs`; routes protected via Bearer JWT middleware, Helmet headers, and endpoint-specific rate limiting.
2. **Medication Regimen CRUD & Adherence Tracking**
   - Create, read, update, and delete medications with duplicate-name validation (case-insensitive, regex-escaped) and allowlisted update fields.
   - One-click **Mark Taken** dose logging (`POST /api/ai/mark-taken`) with daily streak tracking and adherence history.
   - Weekly visual medication calendar (`Calendar` tab) mapping scheduled intake times across each day of the week.
3. **Health Profile & Automatic BMI Calculation**
   - Account settings and medical profile management (`GET /api/profile`, `PUT /api/profile/user`, `PUT /api/profile/health`) storing age, weight, height, gender, chronic conditions, allergies, and server-computed BMI.
4. **AI Health Insights & Risk Scoring**
   - Comprehensive regimen safety scan (`POST /api/ai/full-analysis`) and numerical risk scoring (`POST /api/ai/risk-score`) with dosage guidance, interaction severity badges, risk heatmap, and emergency alerts.
   - Missed-dose recovery guidance (`POST /api/ai/missed-dose`) and schedule conflict optimization (`POST /api/ai/optimize-schedule`).
5. **Digital Twin 24-Hour Health Simulation**
   - Interactive scenario editor and 24-hour pharmacokinetic prediction chart (`POST /api/ai/simulate-health`) powered by Recharts.
6. **Mood-Aware AI Health Coach**
   - Conversational coaching (`POST /api/ai/coach/chat`), persistent conversation history (`GET /api/ai/coach/history`), daily health briefings (`GET/POST /api/ai/coach/daily-brief`), and habit analysis (`GET/POST /api/ai/coach/analyze-habits`).
7. **Medical Report & Prescription Scanner**
   - Upload PDFs (`pdf-parse`) or images (`tesseract.js` OCR) via `POST /api/ai/scan-report` to extract medications and save them directly to the active regimen.
8. **Interactive API Documentation & Health Monitoring**
   - Swagger UI at `/api-docs` and live server/MongoDB status check at `/api/health`.

---

## Technologies Used

- **Frontend:** React 19, Vite 8, React Router v7, Axios, Tailwind CSS v4, Framer Motion, Lucide React, Recharts, React Hot Toast, React Dropzone.
- **Backend:** Node.js, Express 5, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `zod`, `helmet`, `express-rate-limit`, `morgan`, `winston`, `node-cron`, `multer`, `pdf-parse`, `tesseract.js`, `nodemailer`, `swagger-jsdoc`, `swagger-ui-express`.
- **Database:** MongoDB (local or MongoDB Atlas).
- **AI Providers (Optional with Safe Fallbacks):** OpenAI, Groq, and Google Gemini (`@google/genai`).

---

## Application Architecture

The React SPA communicates with the Express REST API over `/api` (proxied by Vite in development). Express validates requests, enforces JWT authentication, orchestrates optional AI/OCR services with Zod schema validation and deterministic fallbacks, and persists records in MongoDB via Mongoose models.

```text
┌─────────────────────────────┐         /api proxy (Vite)        ┌──────────────────────────────┐
│   client/ (React 19 + Vite) │ ───────────────────────────────> │  server/ (Node + Express 5)  │
│  - Pages & UI Components    │ <─────────────────────────────── │  - Auth & Validation (JWT)   │
│  - AuthContext / Theme      │            JSON / HTTP           │  - REST Routes & Swagger     │
└─────────────────────────────┘                                  │  - AI/OCR Services + Cron    │
                                                                 └──────────────┬───────────────┘
                                                                                │ Mongoose ODM
                                                                                ▼
                                                                 ┌──────────────────────────────┐
                                                                 │           MongoDB            │
                                                                 │  Users, Medications, Profile │
                                                                 │  Adherence, Reports, Sims    │
                                                                 └──────────────────────────────┘
```

### Project Structure

```text
Generative_AI/
├── client/                  # React 19 + Vite frontend
│   ├── src/
│   │   ├── components/      # Navbar, Sidebar, ChatAssistant, AI Coach & UI widgets
│   │   ├── context/         # AuthContext, ThemeContext
│   │   └── pages/           # Landing, Login, Register, Dashboard, HealthInsights,
│   │                        # HealthSimulationLab, AICoach, ReportScanner, Profile
├── server/                  # Express 5 + Mongoose backend
│   ├── api/                 # Vercel serverless entry point
│   ├── docs/                # Swagger/OpenAPI specification
│   ├── middleware/          # JWT auth protection & centralized error handler
│   ├── models/              # Mongoose schemas (User, Medication, HealthProfile, etc.)
│   ├── routes/              # auth, medications, profile, reminders, ai, aiCoachRoutes
│   ├── services/            # aiService, aiCoachService, cronService, notificationService
│   ├── tests/               # Node built-in API & MongoDB integration tests
│   ├── seed.js              # Sample user, health profile & medication seeder
│   └── server.js            # Express app setup and server bootstrap
└── docs/
    ├── demo/                # Animated GIF walkthrough
    └── screenshots/         # Verified UI & Swagger screenshots
```

---

## Setup and Installation

### Prerequisites

- **Node.js** 20 or later and `npm`
- **MongoDB** (local `mongod` on `127.0.0.1:27017` or a MongoDB Atlas connection string)
- Optional API keys for OpenAI, Google Gemini, or Groq (the application runs with built-in safe fallbacks if external AI providers are unavailable)

### 1. Install Dependencies

```bash
# Server dependencies
cd server
npm install

# Client dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

Create `server/.env` (never commit secrets):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/mediguide
JWT_SECRET=replace-with-a-long-random-secret

# Optional AI providers
OPENAI_API_KEY=
GEMINI_API_KEY=
GROQ_API_KEY=

# Optional email reminders
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=noreply@mediguide.local

# Production CORS origin
FRONTEND_URL=http://localhost:5173
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000
```

### 3. Seed Sample Data (Optional)

Populate the demo user (`testuser` / `password123`) with a health profile and sample medications (`Lisinopril`, `Metformin`, `Ibuprofen`):

```bash
cd server
node seed.js
```

---

## Running the Application

Run the backend and frontend in two terminals (or use `npm run dev` from `server/` to start both via `concurrently`):

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm run dev
```

Or run them separately:

```bash
# Terminal 1 — API only
cd server
npm start

# Terminal 2 — React client (http://localhost:5173)
cd client
npm run dev
```

- **Frontend App:** http://localhost:5173
- **API Health Check:** http://localhost:5000/api/health
- **Swagger API Docs:** http://localhost:5000/api-docs

---

## Testing, Debugging, and Known Limitations

### Automated Verification

**Backend API & MongoDB Integration Tests (`server/tests/api.test.js`):**

```bash
cd server
npm test
```

Covers 8 integration tests against MongoDB (`mediguide_test` by default, or `TEST_MONGODB_URI`):
- `GET /api/health` database connectivity check
- `POST /api/auth/register` input validation and account creation
- `POST /api/auth/login` invalid credential rejection and JWT issuance
- `GET /api/auth/me` unauthenticated `401` guard and authenticated user retrieval
- Medications CRUD (`POST`, `GET`, `PUT`, `DELETE`), regex-safe duplicate `409` detection, allowlisted field enforcement, and `404` handling
- `POST /api/ai/mark-taken` dose logging and streak increment
- `PUT /api/profile/health` persistence and automatic BMI computation

**Frontend Lint & Production Build:**

```bash
cd client
npm run lint
npm run build
```

### Issues Identified and Fixed During Verification

1. **Modal Positioning Bug (`PageTransition.jsx`):** Framer Motion's `filter: blur(0px)` on `PageTransition` created a CSS containing block that displaced `position: fixed` modals on tall pages; removing `filter` from the route wrapper restored viewport-centered modals across `Dashboard`.
2. **AI Coach `500` Error & Contrast Bug (`aiCoachService.js`, `AICoach.jsx`, `CoachCard.jsx`):** Added Gemini fallback and deterministic fallback responses in `aiCoachService.js` when external models return errors, fixed light-mode heading/card contrast, and fixed the `"Hello, !"` greeting when `displayName` is unset.
3. **Module-Import Cron Lifecycle (`server.js`):** Gated `initCronJobs()` behind `require.main === module` so importing `app` in automated tests or serverless environments does not leave background cron timers open.

### Known Limitations

- No automated browser end-to-end test framework (e.g., Playwright/Cypress) is checked into `package.json`; UI workflows were verified via headless Chrome DevTools Protocol during testing.
- Email reminders (`/api/reminders/send`) require valid SMTP credentials for real delivery; otherwise they simulate send confirmation.
- Scanned image-only PDFs without embedded text require rasterization before OCR (`pdf-parse` extracts embedded text; `tesseract.js` handles JPG/PNG images).

---

## Screenshots

| Landing Page | Login Page |
| :---: | :---: |
| ![Landing Page](docs/screenshots/01-landing.png) | ![Login Page](docs/screenshots/02-login.png) |

| MediPanel Dashboard Overview | Add Medication Modal |
| :---: | :---: |
| ![Dashboard Overview](docs/screenshots/03-dashboard-overview.png) | ![Add Medication Modal](docs/screenshots/04-add-medication-modal.png) |

| Medications List & Persistence | Weekly Schedule Calendar |
| :---: | :---: |
| ![Medications List](docs/screenshots/05-medications-list.png) | ![Schedule Calendar](docs/screenshots/06-schedule-calendar.png) |

| AI Health Insights & Risk Heatmap | Account & Health Profile (Auto BMI) |
| :---: | :---: |
| ![Health Insights](docs/screenshots/07-health-insights.png) | ![Profile Settings](docs/screenshots/08-profile-settings.png) |

| Digital Twin 24-Hour Simulation | AI Health Coach |
| :---: | :---: |
| ![Simulation Lab](docs/screenshots/09-simulation-lab.png) | ![AI Coach](docs/screenshots/10-ai-coach.png) |

| AI Document Scanner | Swagger API Documentation (`/api-docs`) |
| :---: | :---: |
| ![Report Scanner](docs/screenshots/11-report-scanner.png) | ![Swagger API Docs](docs/screenshots/12-swagger-api-docs.png) |

---

## AI Development Experience: Code0

The assessment requires documenting 3–5 development activities performed using the **Code0 VS Code Extension** (`frigga.code0`). Because the Code0 VS Code extension was not installed or executed in this environment, no Code0-assisted edits are fabricated here. Before final submission, complete 3–5 activities in VS Code with Code0 and replace this note with your recorded observations:

1. **Medication API & Schema Walkthrough:** Ask Code0 to trace `POST /api/medications` and `PUT /api/medications/:id`; independently verify the Mongoose schema, regex escaping, and allowlisted update fields in `server/routes/medications.js`.
2. **Validation & Error-Handling Review:** Use Code0 to review edge cases in `server/routes/auth.js` and `server/middleware/error.js`; verify invalid payloads and `401`/`404`/`409` responses via `npm test`.
3. **Frontend API & Modal Debugging:** Ask Code0 to review `client/src/pages/Dashboard.jsx` and `client/src/components/ui/PageTransition.jsx`; verify modal positioning and API responses in the browser network panel.
4. **Setup & Verification Audit:** Ask Code0 to cross-check `README.md` commands and environment variables against `client/package.json`, `server/package.json`, and `server/server.js`.

---

## Repository

- **GitHub Repository:** https://github.com/Om7972/Generative_AI

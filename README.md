# MediGuide AI

MediGuide AI is a medication and personal health tracking application. It helps users keep a medication list, track doses, review health information, and organize reports. AI generated guidance is optional and informational; it is not a diagnosis or a substitute for a clinician or pharmacist.

## Features

- Account registration and login with hashed passwords and JWT authentication.
- Personal medication list with create, update, and delete operations.
- Dose adherence tracking, reminders, health profile, and dashboard summaries.
- Optional AI health coach, risk insights, and report scanning flows.
- Express API documentation at `/api-docs` and a database health endpoint at `/api/health`.

## Technology and architecture

- **Client:** React 19, Vite, React Router, Axios, Tailwind CSS, Recharts.
- **API:** Node.js, Express 5, Mongoose, JWT, bcrypt.
- **Database:** MongoDB.
- **Optional integrations:** OpenAI, Google Gemini, Groq, and SMTP for configured AI and notification features.

The React client calls the Express REST API. Express authenticates protected requests, validates and persists data through Mongoose models, and returns JSON responses. MongoDB stores users, medications, profiles, reminders, and application history.

```text
client (React/Vite)  ── /api proxy ──>  server (Express)  ── Mongoose ──> MongoDB
```

## Requirements

- Node.js 20 or later and npm.
- A MongoDB instance, local or hosted.
- Optional provider keys for AI features. The app can run without AI keys; those integrations may be unavailable or use the configured fallback behavior.

## Setup

1. Clone the repository and configure the API:

   ```bash
   cd server
   npm install
   ```

2. Create `server/.env` (never commit this file):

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
   SMTP_USER=
   SMTP_PASS=
   ```

3. Install and run the client in a second terminal:

   ```bash
   cd client
   npm install
   npm run dev
   ```

4. Run the API in the first terminal:

   ```bash
   cd server
   npm run dev
   ```

Open the Vite URL printed in the client terminal (normally `http://localhost:5173`). The API listens on port 5000. The Vite development proxy forwards `/api` requests to it. For production, configure the frontend URL and API deployment separately; `FRONTEND_URL` is used by the server's production CORS policy.

## Verification

From `client/`, run:

```bash
npm run lint
npm run build
```

From `server/`, run `node --check routes/medications.js` for the medication route syntax check and `npm start` to start the API. Visit `/api/health` to inspect API and MongoDB connection status. Manually verify the main flows by registering, adding/updating/removing a medication, and confirming the list refreshes. A running MongoDB instance is required for account and persistence workflows.

Known limitations: this project does not currently include an automated end-to-end test suite. AI outputs can be wrong and should not be used for treatment decisions. Email reminders require SMTP configuration, and AI flows require a configured provider to use external models.

## Screenshots and demo

Run the app using the setup steps above to view the dashboard and medication workflows. No hosted demo or checked-in screenshots are available yet.

## AI development experience: Code0

The assessment requires Code0 VS Code Extension activities. Code0 was not available in the development environment used for this workspace, so no Code0-assisted actions are claimed here. Before submission, use the extension and replace this note with a truthful activity record. Record 3–5 tasks with the prompt/action, Code0's contribution, what you independently inspected or ran, and the resulting change. Suitable tasks to document after performing them include:

1. Ask Code0 to explain the medication API/model flow; verify the route, schema, and request/response behavior in the source.
2. Ask Code0 to review medication update validation; inspect the allowlisted update fields and try invalid and unauthorized payloads.
3. Ask Code0 to help trace a frontend API error; reproduce the workflow and verify the fix in the browser and API response.
4. Ask Code0 to review the setup guide; compare every command and environment variable with the actual package scripts and server configuration.

These are suggested activities, not claims that they have already been performed.

## Repository

Repository: https://github.com/Om7972/Generative_AI (confirm public visibility before submitting). No separate hosted demonstration is currently configured.

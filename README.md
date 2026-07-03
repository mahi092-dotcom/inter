# HireLoop AI — Enterprise AI Recruitment Platform

A production-grade platform where companies run **real, first-round hiring interviews**
conducted entirely by an AI interviewer — not an interview-practice tool.

## Monorepo Layout

```
ai-recruitment-platform/
├── frontend/     React 18 + Vite + TypeScript + Tailwind + shadcn/ui
└── backend/      Node.js + Express + TypeScript, deployed on Railway
```

Database, auth, and file storage are all Firebase (Firestore, Firebase Auth, Firebase Storage).

## Prerequisites

- Node.js 20+
- A Firebase project (Firestore + Authentication + Storage enabled)
- An OpenAI API key (Chat Completions, Whisper, TTS access)

## Local Setup

### 1. Frontend

```bash
cd frontend
npm install
cp .env.example .env      # fill in Firebase web config + API base URL
npm run dev                # http://localhost:5173
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # fill in Firebase Admin creds, JWT secret, OpenAI key
npm run dev                # http://localhost:8080  (health check: /health)
```

## Environment Variables

See `frontend/.env.example` and `backend/.env.example` for the full list.
Never commit real `.env` files or Firebase service account JSON — both are gitignored.

## Deployment Targets

| Layer     | Provider |
|-----------|----------|
| Frontend  | Vercel   |
| Backend   | Railway  |
| Database  | Firebase Firestore |
| Storage   | Firebase Storage   |

### Deploying the backend to Railway

1. Push this repo to GitHub.
2. Railway Dashboard → **New Project → Deploy from GitHub repo** → select `mahi092-dotcom/inter` (or your repo).
3. Open the new service → **Settings → Root Directory** → set to `backend`.
   Railway will then pick up `backend/railway.json` automatically for build/start commands and health checks.
4. **Settings → Variables** → add every variable listed in `backend/.env.example`
   (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_STORAGE_BUCKET`,
   `JWT_SECRET`, `OPENAI_API_KEY`, `CLIENT_URL`, etc.). Do **not** set `PORT` — Railway injects it
   automatically and `env.ts` already reads `process.env.PORT`.
5. Deploy. Railway builds with Nixpacks using `npm install && npm run build`, then runs `npm start`,
   and polls `/health` to confirm the service is live.
6. Once deployed, copy the public Railway URL and set it as `VITE_API_BASE_URL` in the frontend's
   Vercel environment variables (e.g. `https://your-service.up.railway.app/api/v1`).

Deployment steps are covered in full in Module 17 (Deployment) of the build plan below.

## Build Plan (module-by-module, each awaiting approval before the next)

1. **Project Setup** ✅ *(this module)*
2. Folder Structure ✅ *(this module)*
3. Firebase Configuration
4. Firestore Schema
5. Authentication
6. Landing Page
7. Recruiter Dashboard
8. Candidate Portal
9. Resume Upload & Parsing
10. Job Description Parser
11. AI Interview Engine
12. Voice & Speech System
13. Coding Interview Module
14. AI Evaluation Engine
15. Reports
16. Analytics
17. Deployment (Vercel + Railway + Firebase)

## Path Aliases

**Frontend** (`@/*`, `@components/*`, `@pages/*`, `@hooks/*`, `@lib/*`, `@services/*`,
`@store/*`, `@types/*`, `@contexts/*`, `@constants/*`) are configured in both
`vite.config.ts` and `tsconfig.app.json`.

**Backend** (`@/*`, `@config/*`, `@controllers/*`, `@routes/*`, `@services/*`,
`@middleware/*`, `@models/*`, `@utils/*`, `@types/*`, `@validators/*`) are configured in
`tsconfig.json`, resolved at dev time by `tsx`, and rewritten in compiled output by
`tsc-alias` during `npm run build`.

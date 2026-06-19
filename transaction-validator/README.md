# Transaction Data Validator

A real web platform — separate frontend and backend — for validating and cleaning transaction CSV data, with three AI-powered features built on Google's Gemini API.

## Architecture

This is two independent apps that talk over HTTP:

```
┌─────────────────┐         HTTP          ┌──────────────────┐         HTTPS         ┌─────────────┐
│   Frontend       │  ───────────────────▶ │   Backend         │  ──────────────────▶  │   Gemini    │
│   React + Vite   │  ◀─────────────────── │   Node + Express  │  ◀──────────────────  │   API       │
│   (Vercel)       │                        │   (Render)        │                        │   (Google)  │
└─────────────────┘                        └──────────────────┘                        └─────────────┘
```

- **Frontend** never talks to Gemini directly. It only calls your backend.
- **Backend** holds the Gemini API key as a server-side secret and forwards requests.
- This is the standard, secure pattern — an API key in frontend code is visible to anyone who opens dev tools.

## Features

**Core validation (runs entirely in the frontend, no AI needed)**
- Phone number validation with configurable country-code rules (India = 10 digits, Singapore = 8 digits, etc.)
- Date format validation against a chosen format
- Null/empty checks and general data integrity checks
- Cleaned CSV download (valid rows only)
- Auto-splits large files into smaller chunks for download

**AI features (calls backend → Gemini)**
1. **Smart column mapper** — auto-detects and maps messy/inconsistent CSV headers to standard fields
2. **AI summary report** — plain-English explanation of data quality, common issues, and recommendations
3. **AI fix suggestions** — practical code snippets (SQL/Python) to fix the most common errors found

## Project structure

```
transaction-validator/
├── src/                        ← FRONTEND (React)
│   ├── App.jsx                 # Main app, tab state, orchestration
│   ├── ai.js                   # Calls the backend's /api/ai endpoint
│   ├── validation.js           # CSV parsing + validation logic (client-side)
│   ├── index.css               # All styles
│   ├── main.jsx                 # React entry point
│   └── components/
│       ├── UploadTab.jsx
│       ├── MapperTab.jsx
│       ├── ResultsTab.jsx
│       ├── InsightsTab.jsx
│       └── ChunksTab.jsx
├── server/                     ← BACKEND (Node + Express, fully separate app)
│   ├── index.js                # Express server, /api/ai route, calls Gemini
│   ├── package.json            # Its own dependencies, deployed separately
│   └── .env.example
├── index.html
├── package.json                 # Frontend dependencies
├── vite.config.js
└── .env.example                 # Frontend env (points to backend URL)
```

The frontend and backend each have their own `package.json` and are deployed as two separate services.

## Local setup

### 1. Backend first

```bash
cd server
npm install
cp .env.example .env
```

Open `server/.env` and add your real Gemini key:
```
GEMINI_API_KEY=AIza...
PORT=5000
```

Get a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey).

```bash
npm start
```

Backend runs on `http://localhost:5000`. Test it's alive: open `http://localhost:5000/health` in a browser — should show `{"status":"ok"}`.

### 2. Frontend (in a new terminal)

```bash
# from project root, NOT inside server/
npm install
cp .env.example .env
```

`.env` already points to `http://localhost:5000/api/ai` — correct for local dev, leave as is.

```bash
npm run dev
```

Open `http://localhost:5173`, click **Load sample data** to test instantly, or upload your own CSV.

## Deployment (two separate live services)

### Backend → Render
1. Push this repo to GitHub
2. [render.com](https://render.com) → New → Web Service
3. Connect your repo, set **Root Directory** to `server`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variable `GEMINI_API_KEY` with your real key
7. Deploy — copy the live URL (e.g. `https://your-app.onrender.com`)
8. Visit `https://your-app.onrender.com/health` to confirm it's live

### Frontend → Vercel
1. [vercel.com](https://vercel.com) → New Project → import the same repo
2. Set **Root Directory** to the project root (leave it as `.`, not `server`)
3. Add environment variable:
   - `VITE_API_URL` = `https://your-app.onrender.com/api/ai`
4. Deploy

Your platform is now live: a React app on Vercel calling a Node API on Render, which calls Gemini.

## Notes on tradeoffs

- Chunking and CSV parsing happen client-side for simplicity and fast deployment — for very large files (100k+ rows) a server-side streaming parser would be more robust.
- No authentication or database persistence — out of scope for this assignment's timeline.
- AI calls have a graceful fallback (rule-based mapping / basic stats summary) if Gemini is unreachable, so the app never breaks even without AI.
- Gemini's free tier has generous rate limits, which made it a practical choice for a fast deployment without billing setup.

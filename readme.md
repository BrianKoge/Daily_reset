# Daily Reset

Daily Reset is a responsive productivity dashboard for daily habits, streaks, tasks and weekly progress. The original project used HTML, CSS, vanilla JavaScript and browser local storage. The current full-stack version uses React with Vite and an Express REST API. API data is stored in a local JSON file; no database or account system is required.

## Requirements

- Node.js 20.19+ (Node 22 recommended)
- npm

## Run locally

Open two PowerShell terminals in the repository root.

Terminal 1, start the API:

```powershell
cd server
npm install
npm run dev
```

Terminal 2, start the React client:

```powershell
cd client
npm install
npm run dev
```

Open the Vite URL shown in the client terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to the Express server at `http://localhost:3001`. The API health check is `http://127.0.0.1:3001/api/health`.

## Features

- Create, rename, complete and delete habits.
- Daily habit completion and current streak calculation.
- Create, rename, complete and delete date-specific tasks.
- Daily completion statistics and a seven-day habit chart.
- Loading, empty, retry and API error states.
- Responsive layout for desktop and mobile.
- Persistent local JSON storage in `server/data/db.json`.

## API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check that the API and data file are available |
| GET | `/api/dashboard?date=YYYY-MM-DD` | Dashboard summary for a local calendar date |
| GET | `/api/habits` | List habits |
| GET | `/api/habits/:id` | Read one habit |
| POST | `/api/habits` | Create a habit; name is 1-60 characters |
| PUT | `/api/habits/:id` | Update a habit name or icon |
| DELETE | `/api/habits/:id` | Delete a habit |
| POST | `/api/habits/:id/complete` | Toggle a completion date |
| GET | `/api/tasks?date=YYYY-MM-DD` | List tasks, optionally filtered by date |
| GET | `/api/tasks/:id` | Read one task |
| POST | `/api/tasks` | Create a task for a date; name is 1-120 characters |
| PUT | `/api/tasks/:id` | Update a task name or completion state |
| DELETE | `/api/tasks/:id` | Delete a task |

Invalid input receives HTTP 400, missing records receive 404, and unexpected server errors receive a generic 500 response. The API limits JSON request bodies to 20 KB and does not expose stack traces in responses.

## Data and security notes

The JSON file is suitable for local learning and a single running server. Concurrent writes or multiple server instances can overwrite data, so this is not a production database. The API listens on the local machine only. Do not put secrets in source files. There is no authentication, so do not expose this development API publicly.

## Project structure

```text
daily-reset/
|-- client/
|   `-- src/
|       |-- components/       # Dashboard UI pieces
|       |-- services/api.js   # Fetch-based API client
|       |-- App.jsx           # Dashboard state and page composition
|       |-- App.css
|       `-- index.css
|-- server/
|   |-- data/db.json          # Local persistence and starter habits
|   `-- src/
|       |-- routes/           # Habit and task endpoints
|       |-- middleware/       # Central error handling
|       |-- utils/store.js    # JSON storage helpers
|       |-- app.js
|       `-- server.js
|-- index.html                # Original vanilla version
|-- script.js
|-- style.css
`-- readme.md
```

The original static implementation remains in the repository as a reference while the React application lives in `client/`.

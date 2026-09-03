# Airline Delay Analytics — Frontend

React + Vite + Recharts dashboard that fetches live data from the FastAPI
backend in `../backend`.

## Setup
```bash
npm install
npm run dev
```
Opens at http://localhost:5173. The backend must be running at
http://localhost:8000 first (see `../backend/README.md`) — CORS is already
configured for this.

## Build for production
```bash
npm run build   # outputs to dist/
npm run preview # serve the production build locally
```

## What's interactive here (vs. the static HTML version)
- Data is fetched live from the FastAPI backend, not embedded/hardcoded
- Click a carrier (scatter point or table row) to drill into its monthly
  delay trend via `/api/carrier/{code}`
- Sortable tables, search filters
- 5 tabs, each with a short business-use-case explanation of who would
  actually use that view and why

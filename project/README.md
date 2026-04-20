# MediConnect project

This folder contains the web app + Supabase backend pieces.

## Structure

- `frontend/`: Vite + React app (runs locally in your browser)
- `backend/supabase/`: Supabase migrations + Edge Functions (deployed to Supabase)

## Run locally (frontend)

From `project/frontend`:

```bash
npm install
npm run dev
```

Vite will print the local URL (for example `http://127.0.0.1:5174/`).

## Backend (Supabase)

This repo is currently set up to use a hosted Supabase project (not a local Docker-based Supabase stack).

### What’s already deployed

- Database schema from `backend/supabase/migrations/`
- Storage bucket `diagnosis-images`
- Edge Functions:
  - `chat`
  - `image-analysis`
  - `appointments`
  - `doctor`

### Environment variables (frontend)

The frontend uses `frontend/.env`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Connecting the Python agent (later)

The `chat` Edge Function supports calling an external agent via the `LLM_AGENT_URL` secret.
Once your agent is hosted and reachable from Supabase, set `LLM_AGENT_URL` in the function’s secrets and the UI chat will start using it.


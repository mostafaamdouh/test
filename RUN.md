# How to run this project (local)

This repo contains:

- A **web app** (React/Vite) under `project/frontend`
- A **Supabase backend** (hosted) under `project/backend/supabase`
- A **Python LLM agent** under `agent/` plus a small HTTP wrapper API
- A **fake tool backend** (`fake_backend.py`) that the agent calls for booking/history tools

At the moment, the web app runs locally but uses a **hosted Supabase project** (because local Supabase requires Docker).

---

## Prerequisites

- **Node.js**: installed (used for the frontend)
- **Python**: installed (used for the agent + fake backend)
- **Pip**: installed

Optional:

- **Docker Desktop**: only needed if you want to run Supabase locally (not required for the current setup)

---

## 1) Install dependencies

### Python

From repo root (`x:\Work\clinic-agent`):

```bash
pip install -r requirements.txt
```

### Frontend

```bash
cd project/frontend
npm install
```

---

## 2) Configure environment variables

### Python agent keys

Create/update `x:\Work\clinic-agent\.env` (repo root) with **at least one** provider:

- `GROQ_API_KEY=...` (preferred)
- or `OPENROUTER_API_KEY=...` (fallback)

The agent code loads these from `.env`.

### Frontend

`project/frontend/.env` contains:

- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (hosted Supabase project)
- `VITE_LLM_AGENT_URL` (local Python agent API URL)

Defaults in this repo:

- `VITE_LLM_AGENT_URL=http://127.0.0.1:9000/chat`

---

## 3) Start the local Python services

Open two terminals in the repo root.

### Terminal A: tool backend for the agent

This serves booking/history endpoints used by `agent/tools.py`:

```bash
python -m uvicorn fake_backend:app --host 127.0.0.1 --port 8000
```

You should see it listening on `http://127.0.0.1:8000`.

### Terminal B: LLM agent HTTP API

This exposes the agent at `POST /chat`:

```bash
python -m uvicorn agent.server:app --host 127.0.0.1 --port 9000
```

Health check:

```bash
curl http://127.0.0.1:9000/health
```

---

## 4) Start the frontend

Open another terminal:

```bash
cd project/frontend
npm run dev
```

Vite will print a URL like:

- `http://127.0.0.1:5173/`

If that port is busy, it will choose the next port (e.g. `5174`).

---

## 5) Verify the integration

### AI Assistant chat

In the UI, the “AI Assistant” chat should send messages to:

- `VITE_LLM_AGENT_URL` → `http://127.0.0.1:9000/chat`

The Python agent will then call the tool backend at:

- `http://127.0.0.1:8000` (see `agent/tools.py`)

### Supabase-backed features

Appointments / diagnoses / doctor views call Supabase Edge Functions at:

- `https://<project-ref>.supabase.co/functions/v1/...`

These are configured by `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`.

---

## Notes / common issues

- If the agent server fails to start, it’s usually missing API keys. Ensure `GROQ_API_KEY` or `OPENROUTER_API_KEY` exists in the repo-root `.env`.
- If the agent can’t book/check slots, ensure `fake_backend.py` is running on port `8000`.
- Supabase local dev requires Docker; current setup uses hosted Supabase.


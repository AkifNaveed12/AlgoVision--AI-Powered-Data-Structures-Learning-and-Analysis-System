# AlgoVision deployment guide

AlgoVision runs as two deployments plus Supabase:

| Piece | Host | Address |
| :--- | :--- | :--- |
| Frontend (React + Vite) | Vercel | https://algo-vision-ai-powered-data-structu.vercel.app |
| Backend (FastAPI + compilers) | Render, Docker web service `algovision-api` | https://algovision-api-qza2.onrender.com |
| Auth and database | Supabase | project `xlycpzunpxcxjkqbumvo` |
| AI tutor | Groq | model `openai/gpt-oss-120b` |

The earlier Railway deployment is retired. Nothing in the app points at it any more.

```mermaid
graph TD
    User([Browser])
    Vercel[Vercel: React frontend]
    Render[Render: FastAPI in Docker<br/>g++, gcc, JDK, Node, Python]
    Supabase[(Supabase: auth + Postgres)]
    Groq[Groq: AI tutor]

    User -->|loads the app| Vercel
    User -->|login, session refresh| Supabase
    User -->|API calls with Supabase JWT| Render
    Render -->|service-role queries, admin signup| Supabase
    Render -->|tutor prompts| Groq
```

## Backend on Render

The service is defined in `render.yaml` at the repository root.

- **Runtime:** Docker, built from `backend/Dockerfile`. The build context is `backend/` (`rootDir: backend`), so the Dockerfile copies `requirements.txt` and the code from that folder into `/app/backend`.
- **Plan:** free. The service sleeps after about 15 minutes without traffic, and the first request afterwards takes roughly 50 seconds. The frontend pings `/health` on load to wake it early, and the auth screens explain the wait.
- **Health check:** `/health`, which returns `{"status": "ok"}`.
- **Port:** Render injects `$PORT`; the container's command starts uvicorn on it.
- **Auto-deploy:** every push to `main` redeploys.

### Environment variables

| Variable | Value |
| :--- | :--- |
| `SUPABASE_URL` | `https://<project>.supabase.co` |
| `SUPABASE_KEY` | the Supabase **service_role** key. Server only; never put it in the frontend |
| `GROQ_API_KEY` | Groq API key |
| `GROQ_MODEL` | `openai/gpt-oss-120b` |
| `DEBUG` | `false` |

Set the secret values in the Render dashboard (Environment tab) or with the Render CLI. They are marked `sync: false` in `render.yaml`, so they are never committed.

### Code execution

The compiler and practice endpoints run user code with `subprocess` inside the container, for Python (71), C++ (54), Java (62), JavaScript (63) and C (50). User programs receive an allow-listed environment (`PATH`, `HOME`, `LANG`, `JAVA_HOME` and similar), so they cannot read the Supabase or Groq keys. Judge0 is not used.

## Frontend on Vercel

- **Root directory:** `frontend`
- **Framework preset:** Vite (build `npm run build`, output `dist`)
- **SPA routing:** `frontend/vercel.json` rewrites every path to `index.html`, so deep links such as `/visualizer` load directly.

### Environment variables

| Variable | Value |
| :--- | :--- |
| `VITE_BACKEND_URL` | `https://algovision-api-qza2.onrender.com` |
| `VITE_SUPABASE_URL` | `https://<project>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | the Supabase **anon** key (public by design; RLS protects data) |

Production builds fall back to the Render URL above if `VITE_BACKEND_URL` is missing. Local development uses `VITE_API_BASE_URL`, or `http://localhost:8000` if that is unset.

## Auth flow

- **Sign up:** the frontend calls `POST /auth/signup`. The backend creates the user with the Supabase admin API and `email_confirm: true`, because email auto-confirm is off in the Supabase project. A trigger copies the user into `public.users`. The frontend then signs in.
- **Log in:** done directly with `supabase-js` in the browser. The session persists and refreshes itself.
- **API calls:** axios attaches the current Supabase access token. A 401 signs the user out and returns them to `/login`.

## Running locally

```bash
# backend, from the repository root
python -m venv .venv && .venv/Scripts/pip install -r backend/requirements.txt
.venv/Scripts/python -m uvicorn backend.main:app --port 8000

# frontend
cd frontend && npm install && npm run dev
```

`backend/.env` holds the same variables as Render. On Windows, a `GROQ_API_KEY` set as a system environment variable overrides `.env`; remove or update it if the tutor reports an expired key locally.

## Production checklist

- CORS in `backend/main.py` currently allows every origin. Narrow `allow_origins` to the Vercel domain if the API should not be callable from other sites.
- Keep RLS enabled on every Supabase table holding user data.
- Never commit `.env` files. Secrets live only in the Render and Vercel dashboards.
- After a deploy, run one program in each compiler language from the live site; that proves the Docker image still carries its toolchains.

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from backend.config import settings
from backend.services.guard import guard_middleware

from backend.routers import auth, array, linkedlist, ai_tutor, compiler, practice, performance, report
from backend.routers import bst, graph, sorting, avl

app = FastAPI(
    title="AlgoVision API",
    version="1.0.0",
    description="AI-Powered Data Structures Learning & Analysis System",
)

# Registered before CORS so CORS (added last, outermost) wraps it and a 429 still carries CORS headers.
app.middleware("http")(guard_middleware)

# Only our own frontends may call the API from a browser. Auth is a bearer
# header, not a cookie, so credentials stay off.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.ALLOWED_ORIGINS.split(",") if o.strip()],
    allow_origin_regex=r"https://algo-vision-ai-powered-data-structu[a-z0-9-]*\.vercel\.app",
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
    expose_headers=["Retry-After"],
)

app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(array.router, prefix="/array", tags=["Array"])
app.include_router(linkedlist.router, prefix="/linkedlist", tags=["LinkedList"])
app.include_router(ai_tutor.router, prefix="/ai", tags=["AI Tutor"])
app.include_router(compiler.router, tags=["Compiler"])
app.include_router(practice.router, prefix="/practice", tags=["Practice"])
app.include_router(performance.router, prefix="/performance", tags=["Performance"])
app.include_router(report.router, prefix="/report", tags=["Report"])

# ── V2: Trees & Graphs ──────────────────────────────────────────────────────
app.include_router(bst.router, prefix="/bst", tags=["BST"])
app.include_router(avl.router, prefix="/avl", tags=["AVL"])
app.include_router(graph.router, prefix="/graph", tags=["Graph"])

# ── V3: Sorting & Searching ─────────────────────────────────────────────────
app.include_router(sorting.router, prefix="/sorting", tags=["Sorting"])


@app.get("/")
def root():
    return {"status": "AlgoVision API running", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/health/db")
def health_db():
    """Touches the database, for an uptime pinger: free Supabase projects pause after a week without traffic."""
    from backend.services.supabase_service import supabase
    try:
        supabase.table("practice_problems").select("id").limit(1).execute()
    except Exception:
        return JSONResponse(status_code=503, content={"status": "db unreachable"})
    return {"status": "ok"}

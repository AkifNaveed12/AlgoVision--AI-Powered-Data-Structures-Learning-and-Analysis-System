from supabase import create_client, Client
from fastapi import Header, HTTPException
from datetime import datetime, timezone, timedelta
import hashlib
import threading
import time

from backend.config import settings

class _ClientPerThread:
    """One Supabase client per worker thread.

    Route handlers run in FastAPI's threadpool. A single shared client shares one
    HTTP/2 connection across those threads, and under concurrent load requests
    failed with broken pipes. Each thread now keeps its own client.
    """
    _local = threading.local()

    def __getattr__(self, name):
        client = getattr(self._local, "client", None)
        if client is None:
            client = self._local.client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
        return getattr(client, name)


supabase = _ClientPerThread()


def new_auth_client() -> Client:
    """A throwaway client for user sign-in/sign-up.

    Signing in on the shared service-role client would replace its auth header
    with the user's JWT, so every later DB query from any request would run
    as that user under RLS.
    """
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)


# ─── Auth Helpers ────────────────────────────────────────────────────────────

# Verified tokens are reused for a minute so each request does not cost a
# round trip to Supabase. A revoked token can live on for at most that minute.
_TOKEN_TTL = 60
_token_cache: dict = {}
_cache_lock = threading.Lock()


def verify_token(token: str):
    """Verify a Supabase JWT and return the user object."""
    now = time.monotonic()
    key = hashlib.sha256(token.encode()).hexdigest()
    with _cache_lock:
        hit = _token_cache.get(key)
        if hit and now - hit[0] < _TOKEN_TTL:
            return hit[1]
    try:
        user = supabase.auth.get_user(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    if not user or not user.user:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    with _cache_lock:
        if len(_token_cache) > 5000:
            _token_cache.clear()
        _token_cache[key] = (now, user.user)
    return user.user


def get_current_user(authorization: str = Header(...)):
    """FastAPI dependency: extracts and verifies the Bearer token.

    A plain def on purpose: FastAPI runs it in the threadpool, so the blocking
    Supabase call never stalls the event loop.
    """
    if not authorization.startswith("Bearer ") or len(authorization) > 4096:
        raise HTTPException(status_code=401, detail="Sign in again to continue")
    return verify_token(authorization[7:])


# ─── User Profile ─────────────────────────────────────────────────────────────

def get_user_profile(user_id: str) -> dict:
    """Fetch public.users row for the given UUID."""
    result = supabase.table("users").select("*").eq("id", user_id).limit(1).execute()
    return result.data[0] if result.data else {}


def update_user_full_name(user_id: str, full_name: str) -> dict:
    """Update full_name in public.users."""
    result = supabase.table("users").update({"full_name": full_name}).eq("id", user_id).execute()
    return result.data


# ─── Algorithm Runs ───────────────────────────────────────────────────────────

def save_algorithm_run(user_id: str, run_data: dict) -> dict:
    """Insert a performance record into algorithm_runs."""
    payload = {**run_data, "user_id": user_id}
    result = supabase.table("algorithm_runs").insert(payload).execute()
    return result.data[0] if result.data else {}


def get_algorithm_runs(user_id: str) -> list:
    """Fetch all algorithm runs for the user, newest first."""
    result = (
        supabase.table("algorithm_runs")
        .select("*")
        .eq("user_id", user_id)
        .order("ran_at", desc=True)
        .execute()
    )
    return result.data or []


def get_algorithm_runs_by_names(user_id: str, algorithms: list) -> list:
    """Fetch runs filtered by algorithm names for comparison."""
    result = (
        supabase.table("algorithm_runs")
        .select("*")
        .eq("user_id", user_id)
        .in_("algorithm", algorithms)
        .execute()
    )
    return result.data or []


# ─── Practice ─────────────────────────────────────────────────────────────────

_problems = (0.0, [])


def get_all_problems() -> list:
    """All practice problems, re-read at most every five minutes (the set rarely changes)."""
    global _problems
    if time.monotonic() - _problems[0] > 300 or not _problems[1]:
        result = supabase.table("practice_problems").select("*").order("id").execute()
        _problems = (time.monotonic(), result.data or [])
    return _problems[1]


def get_problem_by_id(problem_id: int) -> dict:
    """Fetch a single practice problem by ID."""
    result = supabase.table("practice_problems").select("*").eq("id", problem_id).single().execute()
    return result.data if result.data else None


def update_user_streak(user_id: str):
    """Calculate and update consecutive day streaks for a user."""
    profile = get_user_profile(user_id)
    last_active = profile.get("last_active_date")
    current_streak = profile.get("current_streak") or 0
    longest_streak = profile.get("longest_streak") or 0
    
    today = datetime.now(timezone.utc).date()
    
    if not last_active:
        new_streak = 1
    else:
        last_date = datetime.strptime(last_active, "%Y-%m-%d").date()
        if last_date == today:
            return profile # already practiced today
        elif last_date == today - timedelta(days=1):
            new_streak = current_streak + 1
        else:
            new_streak = 1
            
    new_longest = max(new_streak, longest_streak)
    
    try:
        result = supabase.table("users").update({
            "current_streak": new_streak,
            "longest_streak": new_longest,
            "last_active_date": today.isoformat()
        }).eq("id", user_id).execute()
        return result.data[0] if result.data else profile
    except Exception:
        return profile


def save_practice_attempt(user_id: str, attempt_data: dict) -> dict:
    """Save a practice submission attempt."""
    payload = {**attempt_data, "user_id": user_id}
    result = supabase.table("practice_attempts").insert(payload).execute()
    
    # Update streak on practice submission
    try:
        update_user_streak(user_id)
    except Exception:
        pass
        
    return result.data[0] if result.data else {}


def get_user_attempts_for_problem(user_id: str, problem_id: int) -> list:
    """Get all attempts a user made on a specific problem."""
    result = (
        supabase.table("practice_attempts")
        .select("*")
        .eq("user_id", user_id)
        .eq("problem_id", problem_id)
        .order("attempted_at", desc=True)
        .execute()
    )
    return result.data or []


def get_user_attempts(user_id: str) -> list:
    """Get all attempts by a user."""
    result = (
        supabase.table("practice_attempts")
        .select("*")
        .eq("user_id", user_id)
        .order("attempted_at", desc=True)
        .execute()
    )
    return result.data or []


# ─── Reports ──────────────────────────────────────────────────────────────────

def save_report(user_id: str, report_file: str, report_type: str = "full") -> dict:
    """Save a report record."""
    payload = {"user_id": user_id, "report_file": report_file, "report_type": report_type}
    result = supabase.table("reports").insert(payload).execute()
    return result.data[0] if result.data else {}


def get_reports(user_id: str) -> list:
    """Get all reports for a user."""
    result = (
        supabase.table("reports")
        .select("*")
        .eq("user_id", user_id)
        .order("generated_at", desc=True)
        .execute()
    )
    return result.data or []


def get_report_by_id(report_id: int) -> dict:
    """Get a single report."""
    result = supabase.table("reports").select("*").eq("id", report_id).single().execute()
    return result.data if result.data else None

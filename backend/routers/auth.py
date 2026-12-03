from datetime import datetime, timedelta, timezone
import logging
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from backend.models.auth_models import SignupRequest, LoginRequest, UserResponse, AuthResponse
from backend.services.supabase_service import (
    supabase, new_auth_client, get_current_user, get_user_profile, get_all_problems,
)

router = APIRouter()
log = logging.getLogger("algovision.auth")


def _is_duplicate(err: str) -> bool:
    err = err.lower()
    return "already registered" in err or "already been registered" in err or "already exists" in err


def _user_payload(user, profile: dict) -> dict:
    return {
        "id": str(user.id),
        "email": user.email,
        "full_name": profile.get("full_name"),
        "current_streak": profile.get("current_streak") or 0,
        "longest_streak": profile.get("longest_streak") or 0,
        "last_active_date": profile.get("last_active_date"),
        "created_at": str(user.created_at) if user.created_at else None,
    }


@router.post("/signup")
def signup(req: SignupRequest):
    """Register a new user. Accounts are created pre-confirmed so users can sign in immediately."""
    if len(req.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")

    try:
        res = supabase.auth.admin.create_user({
            "email": req.email,
            "password": req.password,
            "email_confirm": True,
            "user_metadata": {"full_name": req.full_name} if req.full_name else {},
        })
    except Exception as e:
        if _is_duplicate(str(e)):
            raise HTTPException(status_code=409, detail="An account with this email already exists")
        log.warning("Signup failed: %s", e)
        raise HTTPException(status_code=400, detail="Could not create the account. Check the email address and try again.")

    if not res or not res.user:
        raise HTTPException(status_code=400, detail="Signup failed")

    user_id = str(res.user.id)
    if req.full_name:
        try:
            # The on_auth_user_created trigger inserts the row; fill in the name.
            supabase.table("users").upsert(
                {"id": user_id, "email": req.email, "full_name": req.full_name}
            ).execute()
        except Exception:
            pass  # Non-critical

    return {"message": "Account created", "user_id": user_id}


@router.post("/login", response_model=AuthResponse)
def login(req: LoginRequest):
    """Authenticate and return the Supabase session tokens."""
    try:
        res = new_auth_client().auth.sign_in_with_password({"email": req.email, "password": req.password})
    except Exception as e:
        err = str(e).lower()
        if "invalid" in err or "credentials" in err:
            raise HTTPException(status_code=400, detail="Invalid email or password")
        if "not confirmed" in err:
            raise HTTPException(status_code=400, detail="Email not confirmed")
        log.warning("Login failed: %s", e)
        raise HTTPException(status_code=400, detail="Could not sign in right now. Try again.")

    if not res.session:
        raise HTTPException(status_code=400, detail="Invalid email or password")

    return {
        "access_token": res.session.access_token,
        "refresh_token": res.session.refresh_token,
        "token_type": "bearer",
        "user": _user_payload(res.user, get_user_profile(str(res.user.id))),
    }


@router.get("/me", response_model=UserResponse)
def get_me(current_user=Depends(get_current_user)):
    """Return current user's profile (protected)."""
    return _user_payload(current_user, get_user_profile(str(current_user.id)))


class ProfileUpdate(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=60)


@router.get("/profile")
def get_profile(current_user=Depends(get_current_user)):
    """Profile page data: identity, totals and a year of practice submissions.

    The client buckets submissions by its own local day for the heatmap and streak,
    so a student in UTC+5 does not see their evening work land on tomorrow.
    """
    uid = str(current_user.id)
    meta = current_user.user_metadata or {}
    profile = get_user_profile(uid)
    since = (datetime.now(timezone.utc) - timedelta(days=372)).isoformat()

    # One read of the student's submissions serves the map, the solved list and the totals.
    attempts = (
        supabase.table("practice_attempts").select("problem_id,status,attempted_at")
        .eq("user_id", uid).order("attempted_at").execute().data or []
    )
    accepted = [a for a in reversed(attempts) if a["status"] == "Accepted"]
    runs = (
        supabase.table("algorithm_runs").select("id", count="exact")
        .eq("user_id", uid).limit(1).execute().count or 0
    )
    problems = {p["id"]: p for p in get_all_problems()}

    solved, seen = [], set()
    for a in accepted:
        pid = a["problem_id"]
        if pid in seen or pid not in problems:
            continue
        seen.add(pid)
        solved.append({"id": pid, "title": problems[pid]["title"], "difficulty": problems[pid]["difficulty"], "solved_at": a["attempted_at"]})

    return {
        "id": uid,
        "email": current_user.email,
        "full_name": profile.get("full_name") or meta.get("full_name") or meta.get("name"),
        "avatar_url": meta.get("avatar_url") or meta.get("picture"),
        "provider": (current_user.app_metadata or {}).get("provider", "email"),
        "created_at": str(current_user.created_at) if current_user.created_at else None,
        "stats": {
            "runs": runs,
            "attempts": len(attempts),
            "accepted": len(accepted),
            "solved": len(solved),
            "problems_total": len(problems),
        },
        "solved": solved,
        "activity": [a for a in attempts if a["attempted_at"] >= since],
    }


@router.patch("/profile")
def update_profile(req: ProfileUpdate, current_user=Depends(get_current_user)):
    """Change the display name, in both public.users and the auth metadata."""
    name = req.full_name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Enter a name")
    uid = str(current_user.id)
    try:
        supabase.table("users").upsert({"id": uid, "email": current_user.email, "full_name": name}).execute()
        supabase.auth.admin.update_user_by_id(uid, {"user_metadata": {**(current_user.user_metadata or {}), "full_name": name}})
    except Exception:
        raise HTTPException(status_code=500, detail="Could not save your name. Try again.")
    return {"full_name": name}

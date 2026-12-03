from fastapi import APIRouter, HTTPException, Depends
from backend.models.auth_models import SignupRequest, LoginRequest, UserResponse, AuthResponse
from backend.services.supabase_service import (
    supabase, new_auth_client, get_current_user, get_user_profile,
)

router = APIRouter()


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
async def signup(req: SignupRequest):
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
        raise HTTPException(status_code=400, detail=f"Signup failed: {e}")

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
async def login(req: LoginRequest):
    """Authenticate and return the Supabase session tokens."""
    try:
        res = new_auth_client().auth.sign_in_with_password({"email": req.email, "password": req.password})
    except Exception as e:
        err = str(e).lower()
        if "invalid" in err or "credentials" in err:
            raise HTTPException(status_code=400, detail="Invalid email or password")
        if "not confirmed" in err:
            raise HTTPException(status_code=400, detail="Email not confirmed")
        raise HTTPException(status_code=400, detail=f"Login failed: {e}")

    if not res.session:
        raise HTTPException(status_code=400, detail="Invalid email or password")

    return {
        "access_token": res.session.access_token,
        "refresh_token": res.session.refresh_token,
        "token_type": "bearer",
        "user": _user_payload(res.user, get_user_profile(str(res.user.id))),
    }


@router.get("/me", response_model=UserResponse)
async def get_me(current_user=Depends(get_current_user)):
    """Return current user's profile (protected)."""
    return _user_payload(current_user, get_user_profile(str(current_user.id)))

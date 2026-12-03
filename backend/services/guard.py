"""Request guards: per-client rate limits and body-size caps.

shortcut: limits live in this process's memory. That is exact for the single
Render instance we run; move them to Redis if the API ever runs on several.
"""
import hashlib
import threading
import time
from collections import defaultdict, deque

from fastapi import Request
from fastapi.responses import JSONResponse

# (path prefix, requests per minute, scope). The first matching prefix wins.
# "user" keys on the bearer token (students behind one campus NAT share an IP);
# "ip" keys on the client address; "global" is one bucket for everybody, kept
# under Groq's free-tier ceiling so one busy minute cannot burn the daily quota.
RULES = [
    ("/auth/signup", 5, "ip"),
    ("/auth/login", 10, "ip"),
    ("/ai/query", 10, "user"),
    ("/ai/narrate", 6, "user"),
    ("/ai/speak", 40, "user"),
    ("/ai/transcribe", 8, "user"),
    ("/practice/hint", 10, "user"),
    ("/practice/submit", 10, "user"),
    ("/execute", 12, "user"),
    ("/report/generate", 3, "user"),
]
GLOBAL_RULES = [("/ai/query", 25), ("/ai/narrate", 15), ("/practice/hint", 15)]
IP_CEILING = 240  # any path, per address per minute

MAX_BODY = 512 * 1024
BODY_LIMITS = {"/ai/transcribe": 11 * 1024 * 1024, "/report/generate": 6 * 1024 * 1024}

_hits = defaultdict(deque)
_lock = threading.Lock()


def _allow(key: str, limit: int, now: float) -> float:
    """Sliding one-minute window. Returns 0 when allowed, else seconds to wait."""
    with _lock:
        q = _hits[key]
        while q and now - q[0] > 60:
            q.popleft()
        if len(q) >= limit:
            return 60 - (now - q[0])
        q.append(now)
        if len(_hits) > 50_000:  # drop idle buckets so memory stays flat
            for k in [k for k, v in _hits.items() if not v or now - v[-1] > 60]:
                del _hits[k]
        return 0


def client_ip(request: Request) -> str:
    # Render terminates TLS and forwards the caller in X-Forwarded-For.
    fwd = request.headers.get("x-forwarded-for")
    return fwd.split(",")[0].strip() if fwd else (request.client.host if request.client else "unknown")


def _too_many(wait: float, message: str) -> JSONResponse:
    return JSONResponse(status_code=429, content={"detail": message}, headers={"Retry-After": str(int(wait) + 1)})


async def guard_middleware(request: Request, call_next):
    path = request.url.path
    if request.method == "OPTIONS" or path in ("/health", "/"):
        return await call_next(request)

    limit = next((v for p, v in BODY_LIMITS.items() if path.startswith(p)), MAX_BODY)
    size = request.headers.get("content-length")
    if size and size.isdigit() and int(size) > limit:
        return JSONResponse(status_code=413, content={"detail": "That request is too large."})

    now = time.monotonic()
    ip = client_ip(request)
    wait = _allow(f"ip:{ip}", IP_CEILING, now)
    if wait:
        return _too_many(wait, "Too many requests from your network. Wait a minute and try again.")

    for prefix, per_min, scope in RULES:
        if path.startswith(prefix):
            auth = request.headers.get("authorization", "")
            who = hashlib.sha256(auth.encode()).hexdigest()[:24] if scope == "user" and auth else ip
            wait = _allow(f"{prefix}:{who}", per_min, now)
            if wait:
                return _too_many(wait, f"You are going a little fast. Try again in {int(wait) + 1} seconds.")
            break

    for prefix, per_min in GLOBAL_RULES:
        if path.startswith(prefix):
            wait = _allow(f"global:{prefix}", per_min, now)
            if wait:
                return _too_many(wait, "The AI tutor is busy with other students right now. Try again in a minute.")
            break

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response

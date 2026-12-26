"""Site-wide login: one shared password, not per-user identity."""

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel, Field

from app.core.rate_limit import global_login_limiter, login_limiter
from app.core.site_auth import issue_token, verify_password

router = APIRouter()


class LoginRequest(BaseModel):
    password: str = Field(min_length=1)


class LoginResponse(BaseModel):
    token: str


def _client_key(request: Request) -> str:
    # Behind Render's proxy request.client is the proxy; use the forwarded client.
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest, request: Request) -> LoginResponse:
    key = _client_key(request)
    wait = max(login_limiter.retry_after(key), global_login_limiter.retry_after("all"))
    if wait:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many failed attempts. Try again later.",
            headers={"Retry-After": str(wait)},
        )
    if not verify_password(body.password):
        login_limiter.record_failure(key)
        global_login_limiter.record_failure("all")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect password")
    login_limiter.reset(key)
    return LoginResponse(token=issue_token())

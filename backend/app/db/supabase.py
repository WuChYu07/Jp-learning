from functools import lru_cache

from supabase import Client, ClientOptions, create_client

from app.core.config import settings
from app.core.http_client import create_sync_client


@lru_cache
def get_supabase_client() -> Client:
    """Service-role client for privileged backend operations."""
    httpx_client = create_sync_client()
    options = ClientOptions(httpx_client=httpx_client)
    return create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_SERVICE_ROLE_KEY,
        options=options,
    )

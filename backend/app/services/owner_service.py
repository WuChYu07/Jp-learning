"""Single-tenant owner id used when AUTH_ENABLED=false."""

from __future__ import annotations

import logging

from supabase import Client

from app.core.config import settings
from app.db.supabase import get_supabase_client

logger = logging.getLogger(__name__)


def owner_id() -> str:
    """DEV_USER_ID when set, otherwise the built-in owner id."""
    return settings.DEV_USER_ID.strip() or settings.SINGLETON_OWNER_ID


def ensure_owner_user(db: Client | None = None) -> str:
    """Ensure the owner row exists in public.users. Returns owner id."""
    user_id = owner_id()
    client = db or get_supabase_client()
    existing = (
        client.table("users")
        .select("id")
        .eq("id", user_id)
        .maybe_single()
        .execute()
    )
    if existing is not None and existing.data:
        return user_id

    try:
        client.table("users").insert(
            {
                "id": user_id,
                "username": "owner" if user_id == settings.SINGLETON_OWNER_ID else user_id,
                "display_name": "Komorebi Owner",
            }
        ).execute()
    except Exception as exc:
        # Race or migration 012 not applied yet — log and continue;
        # score writes will surface a clearer DB error.
        logger.warning("Could not ensure singleton owner user: %s", exc)

    return user_id

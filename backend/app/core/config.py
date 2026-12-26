from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolve backend/.env regardless of the shell's current working directory.
# On Railway/Render there is usually no .env file — env vars come from the platform.
BACKEND_ROOT = Path(__file__).resolve().parents[2]
ENV_FILE = BACKEND_ROOT / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ENV_FILE if ENV_FILE.is_file() else None,
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # App
    APP_NAME: str = "Komorebi Japanese API"
    APP_ENV: str = "development"
    DEBUG: bool = True
    API_V1_PREFIX: str = "/api/v1"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"

    # Supabase
    SUPABASE_URL: str
    # Publishable key (sb_publishable_...) — replaces legacy anon key
    SUPABASE_ANON_KEY: str

    # Secret key (sb_secret_...) — replaces legacy service_role key; backend only
    SUPABASE_SERVICE_ROLE_KEY: str

    # Gemini
    GEMINI_API_KEY: str
    # Optional comma-separated backup keys (2–3 total including GEMINI_API_KEY)
    GEMINI_API_KEYS: str = ""
    GEMINI_MODEL: str = "gemini-2.5-flash"
    GEMINI_EMBEDDING_MODEL: str = "gemini-embedding-001"
    # Native Gemini text-to-speech (separate model family from GEMINI_MODEL).
    GEMINI_TTS_MODEL: str = "gemini-2.5-flash-preview-tts"
    # One of the prebuilt Gemini voices (Kore, Puck, Zephyr, Leda, ...).
    GEMINI_TTS_VOICE: str = "Kore"
    TTS_STORAGE_BUCKET: str = "tts-audio"
    EMBEDDING_DIM: int = 768
    # Grammar-note embeddings cluster tightly; keep threshold high (P3: raised to cut weak links).
    EMBEDDING_SIMILARITY_THRESHOLD: float = 0.93
    EMBEDDING_MATCH_TOP_K: int = 3
    # Only keep neighbors within this gap of the best match (filters soft clusters).
    EMBEDDING_MAX_SCORE_GAP: float = 0.015
    # Looser tier: shown as "possibly related" (lower confidence) rather than
    # strict same_meaning. No gap filter applied within this tier.
    # Raised from 0.85 — the low 0.85s tended to surface topically-adjacent
    # but not actually related matches (shared wording like "ongoing/持續"
    # without being the same grammar concept).
    EMBEDDING_RELATED_THRESHOLD: float = 0.87
    # Cap Gemini calls per entity when it has many definitions/usages.
    EMBEDDING_MAX_SENSES_PER_ENTITY: int = 4

    # Rate limiting — free tier resets daily, so by default this only warns
    # (see AI_DAILY_LIMIT_ENFORCE) rather than blocking usage.
    DAILY_AI_REQUEST_LIMIT: int = 50
    AI_DAILY_LIMIT_ENFORCE: bool = False

    # SRS
    SRS_DEFAULT_EASINESS_FACTOR: float = 2.1
    SRS_DEFAULT_INTERVAL_DAYS: int = 1

    # Auth — set false for single-user / local dev (no JWT required)
    AUTH_ENABLED: bool = False
    # Optional override; when empty and AUTH_ENABLED=false, uses SINGLETON_OWNER_ID
    DEV_USER_ID: str = ""
    # Fixed solo-owner UUID (created by migration 012 / ensure_owner_user).
    # Do not change after progress rows exist in production.
    SINGLETON_OWNER_ID: str = "a0000000-0000-4000-8000-000000000001"

    # TLS — set false only for local dev if Windows SSL chain fails
    SSL_VERIFY: bool = True

    # Notion (optional — used by sync / probe scripts)
    NOTION_TOKEN: str = ""
    # Legacy fallback if only one page is configured
    NOTION_PAGE_ID: str = ""
    NOTION_VOCAB_PAGE_ID: str = ""
    NOTION_GRAMMAR_PAGE_ID: str = ""
    NOTION_AUTO_APPROVE: bool = False
    NOTION_STORAGE_BUCKET: str = "notion-images"
    # Shared secret for POST /notion/scheduled-check (e.g. GitHub Actions cron).
    # Endpoint refuses all requests while empty — never leave it open on a public deploy.
    SCHEDULED_SYNC_TOKEN: str = ""

    # Site-wide login gate (independent of AUTH_ENABLED/Supabase Auth) — a single
    # shared credential protecting the whole /api/v1 surface from anyone who finds
    # the URL. bcrypt hash, never the plaintext password. Login always fails while
    # empty, so /api/v1 fails closed rather than open if this isn't configured.
    ADMIN_PASSWORD_HASH: str = ""
    # HMAC signing key for the login token. Generate with secrets.token_urlsafe(32).
    SITE_AUTH_SECRET: str = ""

    @field_validator("SUPABASE_URL")
    @classmethod
    def normalize_supabase_url(cls, value: str) -> str:
        return value.rstrip("/").removesuffix("/rest/v1")

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def gemini_api_key_list(self) -> list[str]:
        """Primary + backup Gemini keys, de-duplicated, order preserved."""
        keys: list[str] = []
        for raw in [self.GEMINI_API_KEY, *self.GEMINI_API_KEYS.split(",")]:
            key = raw.strip()
            if key and key not in keys:
                keys.append(key)
        return keys


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

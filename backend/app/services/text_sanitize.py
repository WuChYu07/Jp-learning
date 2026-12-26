"""Sanitize text before database insert."""


def clean_text(value: str | None) -> str | None:
    if value is None:
        return None
    return value.replace("\x00", "").replace("\u0000", "").strip()


def like_pattern(needle: str) -> str:
    """`%needle%` for a PostgREST ilike filter, without characters that act as
    wildcards or would end a quoted value."""
    return "%" + "".join(ch for ch in needle if ch not in '%*"\\') + "%"

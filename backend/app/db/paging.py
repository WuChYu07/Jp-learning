"""Read every row of a query: PostgREST returns at most 1000 rows per request."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

PAGE_SIZE = 1000


def fetch_all(build_query: Callable[[], Any], page_size: int = PAGE_SIZE) -> list[dict[str, Any]]:
    """`build_query` must return a new query each time, ordered by a unique
    column (e.g. id); without a fixed order, pages can repeat or miss rows."""
    rows: list[dict[str, Any]] = []
    while True:
        start = len(rows)
        batch = build_query().range(start, start + page_size - 1).execute().data or []
        rows.extend(batch)
        if len(batch) < page_size:
            return rows

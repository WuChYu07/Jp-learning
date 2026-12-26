"""Mixed flashcard queues: due + new + low-score, day-stable shuffle."""

from __future__ import annotations

import hashlib
import random
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Any

from app.db.paging import fetch_all

COOLDOWN_HOURS = 24


@dataclass
class ReviewPools:
    """Everything the review deck is built from, for one user and one content type."""

    active_total: int
    due_ids: list[str]
    due_overdue_hours: dict[str, float]
    new_ids: list[str]
    score_by_id: dict[str, float]
    cooldown_ids: set[str]


def load_review_pools(
    db: Any,
    user_id: str,
    *,
    content_table: str,
    progress_table: str,
    id_column: str,
) -> ReviewPools:
    """Read progress and content rows. Archived content is left out of every pool."""
    now = datetime.now(UTC)
    active_ids = [
        row["id"]
        for row in fetch_all(
            lambda: db.table(content_table)
            .select("id, created_at")
            .neq("sync_status", "archived")
            .order("created_at")
            .order("id")
        )
    ]
    active = set(active_ids)
    progress = [
        row
        for row in fetch_all(
            lambda: db.table(progress_table)
            .select(f"{id_column}, review_score, updated_at, next_review_date")
            .eq("user_id", user_id)
            .order(id_column)
        )
        if row[id_column] in active
    ]

    due: list[tuple[float, str]] = []
    cooldown_ids: set[str] = set()
    for row in progress:
        overdue = (now - _parse_time(row["next_review_date"])).total_seconds() / 3600
        if overdue >= 0:
            due.append((overdue, row[id_column]))
        updated_at = row.get("updated_at")
        if updated_at and now - _parse_time(updated_at) <= timedelta(hours=COOLDOWN_HOURS):
            cooldown_ids.add(row[id_column])
    due.sort(key=lambda item: -item[0])  # most overdue first

    seen = {row[id_column] for row in progress}
    return ReviewPools(
        active_total=len(active_ids),
        due_ids=[content_id for _, content_id in due],
        due_overdue_hours={content_id: hours for hours, content_id in due},
        new_ids=[content_id for content_id in active_ids if content_id not in seen],
        score_by_id={row[id_column]: float(row.get("review_score") or 0) for row in progress},
        cooldown_ids=cooldown_ids,
    )


def _parse_time(value: object) -> datetime:
    return datetime.fromisoformat(str(value).replace("Z", "+00:00"))


def daily_seed(user_id: str, salt: str = "") -> int:
    day = datetime.now(UTC).date().isoformat()
    digest = hashlib.sha256(f"{user_id}:{day}:{salt}".encode()).hexdigest()
    return int(digest[:8], 16)


def seeded_shuffle(ids: list[str], seed: int) -> list[str]:
    rng = random.Random(seed)
    out = list(ids)
    rng.shuffle(out)
    return out


def weighted_order(
    ids: list[str],
    score_by_id: dict[str, float],
    seed: int,
) -> list[str]:
    """Order ids with low-score bias without depleting randomness across the day.

    Linear weight (not squared) so a handful of rock-bottom scores don't
    monopolize every draw and crowd out other below-average words.
    """
    if not ids:
        return []
    rng = random.Random(seed)
    # Soft ranking: sample without replacement using score weights
    remaining = list(ids)
    ordered: list[str] = []
    while remaining:
        weights = [(100.0 - float(score_by_id.get(vid, 0.0)) + 1.0) for vid in remaining]
        pick = rng.choices(remaining, weights=weights, k=1)[0]
        ordered.append(pick)
        remaining.remove(pick)
    return ordered


DUE_OVERDUE_CAP_HOURS = 14 * 24  # beyond ~2 weeks overdue, treat as equally "very overdue"


def overdue_weighted_order(
    ids: list[str],
    overdue_hours_by_id: dict[str, float],
    seed: int,
    cap_hours: float = DUE_OVERDUE_CAP_HOURS,
) -> list[str]:
    """Order due ids with a bias toward the most overdue (e.g. a card that was
    marked "again" and never revisited), so it's likely to resurface near the
    start of the next session rather than being buried in a long due backlog.
    Capped so a card neglected for months doesn't dominate every session forever.
    """
    if not ids:
        return []
    rng = random.Random(seed)
    remaining = list(ids)
    ordered: list[str] = []
    while remaining:
        weights = [min(overdue_hours_by_id.get(vid, 0.0), cap_hours) + 1.0 for vid in remaining]
        pick = rng.choices(remaining, weights=weights, k=1)[0]
        ordered.append(pick)
        remaining.remove(pick)
    return ordered


def pool_sizes(
    due_ids: list[str],
    new_ids: list[str],
    score_by_id: dict[str, float],
    cooldown_ids: set[str] | None = None,
) -> dict[str, int]:
    """Count-only mirror of build_mixed_review_queue's pool membership rules,
    for display (e.g. a dashboard widget) without building the full queue."""
    excluded = set(due_ids) | (cooldown_ids or set())
    early_count = sum(1 for vid in score_by_id if vid not in excluded)
    return {"due": len(due_ids), "new": len(new_ids), "early": early_count}


def build_mixed_review_queue(
    *,
    due_ids: list[str],
    new_ids: list[str],
    score_by_id: dict[str, float],
    seed: int,
    due_per_block: int = 4,
    new_per_block: int = 4,
    low_per_block: int = 2,
    cooldown_ids: set[str] | None = None,
    due_overdue_hours: dict[str, float] | None = None,
) -> list[str]:
    """
    Build a day-stable mixed deck.

    Each block prefers: due / never-seen / low-score (including not-yet-due).
    Empty pools are filled from whatever remains so pagination still works.
    `cooldown_ids` (e.g. reviewed in the last 24h) are excluded from the
    low-score pool so the same worst-scoring words don't get pulled back in
    on the very next session before their score has a chance to move.
    `due_overdue_hours`, when given, biases the due block toward the most
    overdue cards (e.g. one marked "again" and not revisited) instead of a
    plain shuffle, so a failed card is likely to resurface early next session.
    """
    due = (
        overdue_weighted_order(due_ids, due_overdue_hours, seed)
        if due_overdue_hours
        else seeded_shuffle(due_ids, seed)
    )
    new = seeded_shuffle(new_ids, seed + 1)
    excluded = set(due_ids) | (cooldown_ids or set())
    early_pool = [vid for vid in score_by_id if vid not in excluded]
    early = weighted_order(early_pool, score_by_id, seed + 2)

    queue: list[str] = []
    seen: set[str] = set()
    di = ni = ei = 0
    block_size = due_per_block + new_per_block + low_per_block

    def take(src: list[str], idx: int, n: int) -> tuple[list[str], int]:
        picked: list[str] = []
        while n > 0 and idx < len(src):
            vid = src[idx]
            idx += 1
            if vid in seen:
                continue
            seen.add(vid)
            picked.append(vid)
            n -= 1
        return picked, idx

    while di < len(due) or ni < len(new) or ei < len(early):
        block: list[str] = []
        chunk, di = take(due, di, due_per_block)
        block.extend(chunk)
        chunk, ni = take(new, ni, new_per_block)
        block.extend(chunk)
        chunk, ei = take(early, ei, low_per_block)
        block.extend(chunk)

        # Fill shortfall from any remaining pool
        while len(block) < block_size:
            if di < len(due):
                chunk, di = take(due, di, 1)
            elif ni < len(new):
                chunk, ni = take(new, ni, 1)
            elif ei < len(early):
                chunk, ei = take(early, ei, 1)
            else:
                break
            if not chunk:
                # take skipped duplicates; avoid infinite loop
                if di >= len(due) and ni >= len(new) and ei >= len(early):
                    break
                continue
            block.extend(chunk)

        if not block:
            break
        queue.extend(block)

    return queue

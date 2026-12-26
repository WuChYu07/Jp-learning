from datetime import UTC, date, datetime, timedelta

from fake_db import FakeDb

from app.db.paging import fetch_all
from app.services.review_activity_service import current_streak
from app.services.review_queue import load_review_pools


def _pools(vocab, progress):
    db = FakeDb(vocabularies=vocab, user_vocab_progress=progress)
    return load_review_pools(
        db,
        "me",
        content_table="vocabularies",
        progress_table="user_vocab_progress",
        id_column="vocabulary_id",
    )


def _progress(vocab_id, due, reviewed, score=50):
    return {
        "user_id": "me",
        "vocabulary_id": vocab_id,
        "next_review_date": due.isoformat(),
        "updated_at": reviewed.isoformat(),
        "review_score": score,
    }


def test_fetch_all_reads_past_the_row_cap():
    db = FakeDb(vocabularies=[{"id": i} for i in range(2500)])
    rows = fetch_all(lambda: db.table("vocabularies").select("id").order("id"))
    assert [r["id"] for r in rows] == list(range(2500))


def test_archived_words_are_in_no_pool():
    now = datetime.now(UTC)
    week_ago = now - timedelta(days=7)
    pools = _pools(
        [
            {"id": "due", "sync_status": "synced"},
            {"id": "new", "sync_status": "synced"},
            {"id": "gone-due", "sync_status": "archived"},
            {"id": "gone-new", "sync_status": "archived"},
        ],
        [_progress("due", now - timedelta(days=1), week_ago),
         _progress("gone-due", now - timedelta(days=1), week_ago)],
    )
    assert pools.due_ids == ["due"]
    assert pools.new_ids == ["new"]
    assert pools.active_total == 2
    assert "gone-due" not in pools.score_by_id


def test_streak_ends_after_a_missed_day():
    today = date(2026, 12, 26)
    assert current_streak(5, "2026-12-26T01:00:00Z", today) == 5
    assert current_streak(5, "2026-12-25T23:00:00+00:00", today) == 5
    assert current_streak(5, "2026-12-24T10:00:00Z", today) == 0
    assert current_streak(0, None, today) == 0

"""Incremental-sync classification against a fake Supabase client."""

from types import SimpleNamespace

from app.models.schemas.grammar import GrammarItemInput, GrammarUsageBase
from app.services.notion.diff import annotate_grammar_sync_changes


class FakeDb:
    def __init__(self, rows):
        self._rows = rows

    def table(self, _name):
        return self

    def select(self, *_a, **_k):
        return self

    def in_(self, _col, values):
        self._values = set(values)
        return self

    def execute(self):
        return SimpleNamespace(
            data=[r for r in self._rows if r["notion_block_id"] in self._values]
        )


def _item(block_id, hash_):
    return GrammarItemInput(
        grammar_point="〜ながら",
        usages=[GrammarUsageBase(semantic_concept="c", connection_rule="r")],
        notion_block_id=block_id,
        source_content_hash=hash_,
    )


def test_new_updated_unchanged_archived():
    db = FakeDb(
        [
            {"notion_block_id": "same", "source_content_hash": "h1", "sync_status": "synced"},
            {"notion_block_id": "edited", "source_content_hash": "old", "sync_status": "synced"},
            {"notion_block_id": "gone", "source_content_hash": "x", "sync_status": "archived"},
        ]
    )
    items = [
        _item("same", "h1"),
        _item("edited", "new"),
        _item("fresh", "h"),
        _item(None, "h"),
        _item("gone", "different"),
    ]
    counts = annotate_grammar_sync_changes(items, db)
    assert [i.sync_change for i in items] == [
        "unchanged", "updated", "new", "new", "unchanged",
    ]
    assert counts == (2, 1, 2)


def test_empty_input():
    assert annotate_grammar_sync_changes([], FakeDb([])) == (0, 0, 0)

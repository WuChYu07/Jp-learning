"""Delete all learning content and review history via the Supabase service role.

Usage (from backend/):
    python scripts/db_cleanup.py          # only shows how many rows would go
    python scripts/db_cleanup.py --yes    # deletes them (cannot be undone)
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_ROOT))

from app.db.supabase import get_supabase_client

TABLES = [
    "content_links",
    "content_embeddings",
    "review_events",
    "user_vocab_progress",
    "user_grammar_progress",
    "vocabulary_definitions",
    "grammar_usages",
    "vocabularies",
    "grammars",
    "content_ingestions",
]


def main() -> None:
    parser = argparse.ArgumentParser(description="Delete learning content")
    parser.add_argument("--yes", action="store_true", help="Really delete the rows")
    args = parser.parse_args()

    db = get_supabase_client()

    def key(table: str) -> str:
        return "entity_id" if table == "content_embeddings" else "id"

    def count(table: str) -> int:
        return db.table(table).select(key(table), count="exact").limit(1).execute().count or 0

    for table in TABLES:
        before = count(table)
        if args.yes:
            db.table(table).delete().neq(key(table), "00000000-0000-0000-0000-000000000000").execute()
            print(f"  {table}: {before} -> {count(table)} rows")
        else:
            print(f"  {table}: {before} rows")

    print("Done. Schema and users preserved." if args.yes else "Nothing deleted. Add --yes to delete.")


if __name__ == "__main__":
    main()

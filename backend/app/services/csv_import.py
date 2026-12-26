"""Read a vocabulary or grammar CSV (see data/README.md for the columns). No AI."""

from __future__ import annotations

import csv
import io

from app.models.schemas.common import ExampleSentence, JlptLevel
from app.models.schemas.grammar import GrammarItemInput, GrammarUsageBase
from app.models.schemas.ingestion import IngestionParseResult
from app.models.schemas.vocab import VocabularyDefinitionBase, VocabularyItemInput


def parse_csv(data: bytes) -> IngestionParseResult:
    """The header row decides what the file holds. Raises ValueError with a
    message for the user when the file cannot be read."""
    try:
        text = data.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise ValueError("檔案不是 UTF-8 編碼。用 Excel 存檔時請選「CSV UTF-8」。") from None

    reader = csv.DictReader(io.StringIO(text))
    columns = {name.strip() for name in reader.fieldnames or [] if name}
    rows = [
        {key.strip(): value.strip() for key, value in row.items() if key and isinstance(value, str)}
        for row in reader
    ]
    if "grammar_point" in columns:
        result = IngestionParseResult(grammars=_grammars(rows))
    elif columns & {"kanji", "kana"} and "meaning" in columns:
        result = IngestionParseResult(vocabularies=_vocabularies(rows))
    else:
        raise ValueError("看不懂欄位。單字檔要有 kanji、kana、meaning；文法檔要有 grammar_point。")
    if not result.vocabularies and not result.grammars:
        raise ValueError("檔案裡沒有可以匯入的資料列。")
    return result


def _vocabularies(rows: list[dict[str, str]]) -> list[VocabularyItemInput]:
    items = []
    for row in rows:
        kanji, kana, meaning = row.get("kanji"), row.get("kana"), row.get("meaning")
        if not meaning or not (kanji or kana):
            continue
        level = row.get("jlpt_level", "").upper()
        items.append(
            VocabularyItemInput(
                word=kanji or kana,
                reading=kana if kanji and kana else None,
                jlpt_level=JlptLevel(level) if level in JlptLevel else JlptLevel.UNKNOWN,
                definitions=[
                    VocabularyDefinitionBase(
                        part_of_speech=row.get("part_of_speech") or "other",
                        meaning_zh=meaning,
                        example_sentences=_example(row, "example_sentence"),
                    )
                ],
            )
        )
    return items


def _grammars(rows: list[dict[str, str]]) -> list[GrammarItemInput]:
    """Rows with the same grammar_point are different usages of one entry."""
    items: dict[str, GrammarItemInput] = {}
    for row in rows:
        point = row.get("grammar_point")
        meaning = row.get("meaning_zh") or row.get("semantic_concept")
        if not point or not meaning:
            continue
        usage = GrammarUsageBase(
            semantic_concept=row.get("semantic_concept") or meaning,
            connection_rule=row.get("connection_rule", ""),
            meaning_zh=meaning,
            example_sentences=_example(row, "example_japanese"),
        )
        if point in items:
            items[point].usages.append(usage)
        else:
            items[point] = GrammarItemInput(
                grammar_point=point, jlpt_level=row.get("jlpt_level", ""), usages=[usage]
            )
    return list(items.values())


def _example(row: dict[str, str], column: str) -> list[ExampleSentence]:
    if not row.get(column):
        return []
    return [
        ExampleSentence(
            japanese=row[column],
            reading=row.get("example_reading") or None,
            chinese=row.get("example_chinese") or None,
        )
    ]

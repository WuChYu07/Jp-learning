from pathlib import Path

import pytest

from app.services.csv_import import parse_csv

CURATED = Path(__file__).resolve().parents[2] / "data" / "curated"


def test_the_seed_files_import_completely():
    words = parse_csv((CURATED / "vocabulary.csv").read_bytes()).vocabularies
    assert len(words) == 415
    assert len({(w.word, w.reading) for w in words}) == 415
    assert all(w.definitions[0].meaning_zh for w in words)

    points = parse_csv((CURATED / "grammar.csv").read_bytes()).grammars
    assert sum(len(g.usages) for g in points) == 100
    assert all(u.connection_rule for g in points for u in g.usages)


def test_rows_of_one_grammar_point_become_its_usages():
    data = "grammar_point,meaning_zh,connection_rule\n〜そうだ,聽說,普通形\n〜そうだ,看起來,ます形\n"
    (point,) = parse_csv(data.encode()).grammars
    assert [u.meaning_zh for u in point.usages] == ["聽說", "看起來"]


@pytest.mark.parametrize(
    ("data", "message"),
    [
        ("單字,意思\n家賃,房租\n".encode(), "欄位"),
        ("kanji,kana,meaning\n家賃,やちん,房租\n".encode("cp950", "ignore") + b"\xff", "UTF-8"),
        (b"kanji,kana,meaning\n", "資料列"),
    ],
)
def test_unreadable_files_say_why(data, message):
    with pytest.raises(ValueError, match=message):
        parse_csv(data)

from app.services.grammar_kb import lookup_grammar
from app.services.notion.parser import _extract_examples
from app.services.text_sanitize import like_pattern


def test_lookup_grammar_does_not_mix_up_patterns():
    assert lookup_grammar("〜ように")[0].startswith("為了")
    assert lookup_grammar("〜ようになる") is None
    assert lookup_grammar("〜に違いないです") == lookup_grammar("〜に違いない")


def test_list_marks_are_removed_but_numbers_stay():
    lines = ["1. 本を読みます。", "• 10時に起きます。", "2、水を飲む。", "3月に行きます。"]
    assert [e.japanese for e in _extract_examples(lines)] == [
        "本を読みます。",
        "10時に起きます。",
        "水を飲む。",
        "3月に行きます。",
    ]


def test_like_pattern_drops_characters_that_would_break_the_filter():
    assert like_pattern('50%"a,b') == "%50a,b%"

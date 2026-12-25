from app.services.hash_service import (
    grammar_entry_hash,
    sha256_hex,
    vocab_entry_hash,
)


def test_vocab_hash_ignores_case_and_whitespace():
    assert vocab_entry_hash(" 食べる ", " たべる ") == vocab_entry_hash("食べる", "たべる")


def test_vocab_hash_distinguishes_reading():
    assert vocab_entry_hash("生", "せい") != vocab_entry_hash("生", "なま")


def test_vocab_hash_none_reading_equals_empty():
    assert vocab_entry_hash("猫", None) == vocab_entry_hash("猫", "")


def test_grammar_hash_normalized():
    assert grammar_entry_hash(" ～ながら ") == grammar_entry_hash("～ながら")
    assert grammar_entry_hash("a") == sha256_hex(b"a")

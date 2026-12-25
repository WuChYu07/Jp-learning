import bcrypt

from app.core import site_auth
from app.core.config import settings


def test_fail_closed_when_unconfigured(monkeypatch):
    monkeypatch.setattr(settings, "ADMIN_PASSWORD_HASH", "")
    monkeypatch.setattr(settings, "SITE_AUTH_SECRET", "")
    assert site_auth.verify_password("anything") is False
    assert site_auth.verify_token("whatever") is False


def test_password_and_token_roundtrip(monkeypatch):
    hashed = bcrypt.hashpw(b"secret", bcrypt.gensalt(rounds=4)).decode()
    monkeypatch.setattr(settings, "ADMIN_PASSWORD_HASH", hashed)
    monkeypatch.setattr(settings, "SITE_AUTH_SECRET", "s" * 32)
    assert site_auth.verify_password("secret")
    assert not site_auth.verify_password("wrong")
    token = site_auth.issue_token()
    assert site_auth.verify_token(token)
    assert not site_auth.verify_token(token + "x")


def test_malformed_hash_does_not_crash(monkeypatch):
    monkeypatch.setattr(settings, "ADMIN_PASSWORD_HASH", "not-a-bcrypt-hash")
    assert site_auth.verify_password("x") is False

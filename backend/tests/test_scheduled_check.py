import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app
from app.services.notion_sync_service import notion_sync_service

URL = "/api/v1/notion/scheduled-check"


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(settings, "SCHEDULED_SYNC_TOKEN", "cron-token")
    monkeypatch.setattr(notion_sync_service, "run_scheduled_check", lambda: {"ok": True})
    return TestClient(app)


def test_cron_token_is_enough(client):
    # A cron job has no login token; this used to be refused by the site login.
    res = client.post(URL, headers={"X-Scheduled-Sync-Token": "cron-token"})
    assert res.status_code == 200


def test_wrong_or_missing_token_is_refused(client, monkeypatch):
    assert client.post(URL).status_code == 401
    assert client.post(URL, headers={"X-Scheduled-Sync-Token": "x"}).status_code == 401
    monkeypatch.setattr(settings, "SCHEDULED_SYNC_TOKEN", "")
    assert client.post(URL, headers={"X-Scheduled-Sync-Token": ""}).status_code == 401


def test_other_routes_still_need_the_login(client):
    headers = {"X-Scheduled-Sync-Token": "cron-token"}
    assert client.get("/api/v1/notion/status", headers=headers).status_code == 401
    assert client.get("/api/v1/export", headers=headers).status_code == 401

"""Tiny in-memory failed-login limiter (single-process; fine for the solo Render
instance). Counts failures per client within a sliding window and blocks once
the cap is hit, so the shared password can't be brute-forced."""

from __future__ import annotations

import time
from collections import defaultdict, deque

MAX_FAILURES = 5
MAX_TOTAL_FAILURES = 50
WINDOW_SECONDS = 15 * 60


class LoginRateLimiter:
    def __init__(self, max_failures: int = MAX_FAILURES, window: int = WINDOW_SECONDS):
        self.max_failures = max_failures
        self.window = window
        self._failures: dict[str, deque[float]] = defaultdict(deque)

    def _prune(self, key: str, now: float) -> deque[float]:
        q = self._failures[key]
        while q and now - q[0] > self.window:
            q.popleft()
        if not q:
            self._failures.pop(key, None)
            return deque()
        return q

    def retry_after(self, key: str, now: float | None = None) -> int:
        """Seconds until the client may try again; 0 if not blocked."""
        now = time.monotonic() if now is None else now
        q = self._prune(key, now)
        if len(q) < self.max_failures:
            return 0
        return max(1, int(q[0] + self.window - now) + 1)

    def record_failure(self, key: str, now: float | None = None) -> None:
        now = time.monotonic() if now is None else now
        self._failures[key].append(now)

    def reset(self, key: str) -> None:
        self._failures.pop(key, None)


login_limiter = LoginRateLimiter()
# The client address comes from X-Forwarded-For, which the sender can fake, so
# failures are also counted for everyone together.
global_login_limiter = LoginRateLimiter(max_failures=MAX_TOTAL_FAILURES)

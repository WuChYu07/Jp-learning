from app.core.rate_limit import LoginRateLimiter


def test_blocks_after_max_failures_then_recovers():
    lim = LoginRateLimiter(max_failures=3, window=100)
    for t in (0, 1, 2):
        assert lim.retry_after("ip", now=t) == 0
        lim.record_failure("ip", now=t)
    assert lim.retry_after("ip", now=3) > 0
    assert lim.retry_after("other", now=3) == 0
    assert lim.retry_after("ip", now=200) == 0


def test_reset_clears_failures():
    lim = LoginRateLimiter(max_failures=1, window=100)
    lim.record_failure("ip", now=0)
    assert lim.retry_after("ip", now=1) > 0
    lim.reset("ip")
    assert lim.retry_after("ip", now=1) == 0

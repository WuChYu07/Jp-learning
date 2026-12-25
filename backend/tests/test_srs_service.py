from app.services.srs_service import (
    AGAIN_REQUEUE_MINUTES,
    SrsState,
    apply_review,
    rating_to_quality,
)


def _state(ef=2.5, reps=0, interval=1):
    return SrsState(easiness_factor=ef, repetitions=reps, interval_days=interval)


def test_rating_mapping_and_default():
    assert rating_to_quality("again") == 1
    assert rating_to_quality("GOOD") == 4
    assert rating_to_quality("unknown") == 3


def test_again_resets_streak_and_requeues_in_minutes():
    out = apply_review(_state(reps=5, interval=30), rating_to_quality("again"))
    assert out.repetitions == 0
    assert out.interval_days == 1
    delta = out.next_review_date.timestamp() - __import__("time").time()
    assert 0 < delta <= AGAIN_REQUEUE_MINUTES * 60 + 5


def test_again_still_lowers_easiness_but_not_below_floor():
    out = apply_review(_state(ef=1.3), 1)
    assert out.easiness_factor == 1.3


def test_hard_restarts_interval_ramp():
    out = apply_review(_state(reps=4, interval=20), rating_to_quality("hard"))
    assert out.repetitions == 1
    assert out.interval_days == 1


def test_good_ramp_1_6_then_multiplied():
    first = apply_review(_state(), 4)
    assert (first.repetitions, first.interval_days) == (1, 1)
    second = apply_review(_state(reps=1, interval=1), 4)
    assert second.interval_days == 6
    third = apply_review(_state(reps=2, interval=6), 4)
    assert third.interval_days == max(1, round(6 * third.easiness_factor))


def test_easy_raises_easiness():
    out = apply_review(_state(ef=2.5), 5)
    assert out.easiness_factor > 2.5

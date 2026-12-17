"""Tests du code de la fiche Retry."""

import pytest
from retry.retry import retry


class Transient(Exception):
    pass


def test_full_jitter_plafonne_puis_succes():
    calls, sleeps = [], []

    def call() -> str:
        calls.append(1)
        if len(calls) < 4:
            raise Transient()
        return "ok"

    result = retry(
        call,
        max_attempts=4,
        base_s=0.1,
        max_delay_s=0.3,
        is_retryable=lambda e: isinstance(e, Transient),
        sleep=sleeps.append,
        rand=lambda: 1.0,
    )
    assert result == "ok"
    assert sleeps == pytest.approx([0.1, 0.2, 0.3])


def test_erreur_definitive_non_reessayee():
    calls = []

    def call() -> None:
        calls.append(1)
        raise ValueError("refus métier")

    with pytest.raises(ValueError):
        retry(
            call,
            max_attempts=4,
            base_s=0.1,
            max_delay_s=1,
            is_retryable=lambda e: isinstance(e, Transient),
            sleep=lambda s: None,
        )
    assert len(calls) == 1

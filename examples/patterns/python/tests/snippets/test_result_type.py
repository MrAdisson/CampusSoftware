"""Tests for the code of the Result / Either page."""

from datetime import date

from result_type.gift_card import (
    Err,
    Expired,
    GiftCard,
    InsufficientBalance,
    Ok,
    UnknownCode,
    pay,
)

LAST_DAY = date(2026, 12, 31)
TODAY = date(2026, 6, 1)
CARDS = [GiftCard("NOEL-2025", 5000, LAST_DAY)]


def test_a_successful_payment_gives_the_new_balance():
    assert pay(CARDS, "NOEL-2025", 4500, TODAY) == Ok(500)
    assert pay(CARDS, "NOEL-2025", 100, LAST_DAY) == Ok(4900)


def test_each_refusal_carries_its_own_data():
    assert pay(CARDS, "PAQUES", 100, TODAY) == Err(UnknownCode())
    assert pay(CARDS, "NOEL-2025", 6250, TODAY) == Err(InsufficientBalance(1250))


def test_the_first_failing_step_wins():
    assert pay(CARDS, "NOEL-2025", 9999, date(2027, 1, 1)) == Err(Expired(LAST_DAY))

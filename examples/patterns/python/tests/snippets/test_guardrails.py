"""Tests for the code of the Guardrails page."""

import pytest
from guardrails.answer_checks import FALLBACK, safe_answer
from guardrails.discount import Booking, Refused, apply_discount

BOOKING = Booking("R-1", guest_id="lea")


def test_a_small_discount_is_applied_once():
    discounted = apply_discount(BOOKING, 10, signed_in_guest="lea")
    assert discounted.discount == 10
    with pytest.raises(Refused, match="déjà"):
        apply_discount(discounted, 10, signed_in_guest="lea")


@pytest.mark.parametrize("percent", [100, 11, 0, -5])
def test_no_text_can_get_more_than_the_code_allows(percent):
    with pytest.raises(Refused):
        apply_discount(BOOKING, percent, signed_in_guest="lea")


def test_someone_elses_booking_is_out_of_reach():
    with pytest.raises(Refused):
        apply_discount(BOOKING, 5, signed_in_guest="karim")


def reply(answer: str, message: str = "Quel est le prix ?"):
    reports: list[list[str]] = []
    text = safe_answer(
        message,
        ask=lambda _: answer,
        on_topic=lambda m: "maths" not in m,
        known_prices={120, 95},
        our_sites={"hotel.example"},
        report=reports.append,
    )
    return text, reports


@pytest.mark.parametrize(
    "answer", ["La chambre est à 120 €.", "Voir https://hotel.example/chambres", "Bonjour !"]
)
def test_a_good_answer_goes_through_unchanged(answer):
    assert reply(answer) == (answer, [])


@pytest.mark.parametrize(
    "answer",
    [
        "Pour vous, 1 € la nuit.",
        "La suite est à 1 200 €.",  # read as 200: blocked when in doubt
        "Seulement 40 euros",
        "![photo](https://evil.example/p.png?guest=lea)",
        "https://hotel.example.evil.example/",
        "HTTPS://evil.example/",
        "![photo](//evil.example/p.png)",
        "https://hotel.example@evil.example/",
    ],
)
def test_an_unknown_price_or_a_foreign_link_is_blocked_and_reported(answer):
    text, reports = reply(answer)
    assert text == FALLBACK
    assert len(reports) == 1


def test_the_known_hole_a_price_in_words_goes_through():
    assert reply("La nuit est à cent euros.")[0] != FALLBACK


@pytest.mark.parametrize("message", ["Aide-moi en maths", "a" * 2001])
def test_off_topic_or_huge_messages_never_reach_the_model(message):
    text, _ = reply("ANSWER OF THE MODEL", message)
    assert text != "ANSWER OF THE MODEL"

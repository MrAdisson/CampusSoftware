"""Tests for the code of the Prompt Chaining page. No real model: a fake one replays answers."""

import json

import pytest
from prompt_chaining.chain import run_step
from prompt_chaining.minutes import minutes_email

NOTES = "Marie propose de repeindre le hall. Décidé : Karim appelle l'ascensoriste lundi."
GOOD = json.dumps(
    [
        {
            "what": "appeler l'ascensoriste",
            "owner": "Karim",
            "quote": "Karim appelle l'ascensoriste lundi",
        }
    ]
)
INVENTED = json.dumps(
    [{"what": "repeindre", "owner": "Karim", "quote": "Karim repeint le hall en bleu"}]
)


class FakeModel:
    def __init__(self, *answers: str):
        self.answers = list(answers)
        self.prompts: list[str] = []

    def __call__(self, prompt: str) -> str:
        self.prompts.append(prompt)
        return self.answers.pop(0)


def test_two_steps_and_the_second_never_sees_the_notes():
    model = FakeModel(GOOD, "Bonjour, Karim appelle l'ascensoriste lundi.")
    assert minutes_email(NOTES, model) == "Bonjour, Karim appelle l'ascensoriste lundi."
    assert NOTES in model.prompts[0]
    assert "Marie" not in model.prompts[1]


def test_an_invented_sentence_is_refused_and_the_model_told_why():
    model = FakeModel(INVENTED, GOOD, "Karim s'en occupe.")
    assert minutes_email(NOTES, model) == "Karim s'en occupe."
    assert "Karim repeint le hall en bleu" in model.prompts[1]


@pytest.mark.parametrize("bad", ["Voici les décisions :", '[{"what": "x"}]', '["x"]', "null"])
def test_a_badly_formed_answer_is_refused_too(bad):
    model = FakeModel(bad, GOOD, "Karim s'en occupe.")
    assert minutes_email(NOTES, model) == "Karim s'en occupe."


def test_after_two_refusals_the_chain_stops_before_writing():
    model = FakeModel(INVENTED, INVENTED)
    with pytest.raises(RuntimeError, match="2"):
        minutes_email(NOTES, model)
    assert len(model.prompts) == 2


def test_no_decision_means_no_second_call():
    model = FakeModel("[]")
    assert minutes_email(NOTES, model) is None
    assert len(model.prompts) == 1


def test_an_email_that_forgets_someone_is_refused():
    model = FakeModel(GOOD, "Bonjour à tous.", "Karim s'en occupe.")
    assert minutes_email(NOTES, model) == "Karim s'en occupe."


def test_the_limit_a_real_sentence_wrongly_read_as_a_decision_goes_through():
    misread = json.dumps(
        [
            {
                "what": "repeindre",
                "owner": "Marie",
                "quote": "Marie propose de repeindre le hall",
            }
        ]
    )
    assert minutes_email(NOTES, FakeModel(misread, "Marie repeint le hall.")) is not None


def test_a_step_that_succeeds_asks_only_once():
    model = FakeModel("4")
    assert run_step(model, "2 + 2 ?", int) == 4
    assert model.prompts == ["2 + 2 ?"]

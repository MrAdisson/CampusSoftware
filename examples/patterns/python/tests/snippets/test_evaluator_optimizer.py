from collections.abc import Sequence

from evaluator_optimizer.museum_label import ask_critic, check_rules
from evaluator_optimizer.refine import Draft, Writer, refine


def writes(*versions: str) -> tuple[Writer, list[tuple[str, tuple[str, ...]]]]:
    """A writer that plays the given versions, and remembers what it was told."""
    left = list(versions)
    seen: list[tuple[str, tuple[str, ...]]] = []

    def write(previous: str, problems: Sequence[str]) -> str:
        seen.append((previous, tuple(problems)))
        return left.pop(0)

    return write, seen


RULES = check_rules(max_words=4, date="1889")


def test_the_writer_receives_its_text_and_the_precise_problems() -> None:
    write, seen = writes("un très joli ciel de nuit", "un ciel, 1889")
    assert refine(write, [RULES]) == Draft("un ciel, 1889", 1, ())
    assert seen == [
        ("", ()),
        ("un très joli ciel de nuit", ("6 mots, au lieu de 4 au plus", "la date manque : 1889")),
    ]


def test_a_good_first_version_is_not_rewritten() -> None:
    write, seen = writes("ciel, 1889")
    refine(write, [RULES])
    assert len(seen) == 1


def test_the_best_version_is_kept_not_the_last() -> None:
    write, _ = writes("a b c d e", "un ciel", "a b c d e f")  # 2 problems, 1, then 2
    best = refine(write, [RULES])
    assert best.text == "un ciel"
    assert best.problems == ("la date manque : 1889",)


def test_a_version_that_reached_the_critic_beats_one_stopped_by_the_rules() -> None:
    write, _ = writes("clair-obscur 1889", "un ciel")
    best = refine(write, [RULES, lambda _: ["mot difficile", "phrase longue"]], max_drafts=2)
    assert best.text == "clair-obscur 1889"


def test_the_model_is_not_paid_when_a_rule_already_fails() -> None:
    calls: list[str] = []

    def model(prompt: str) -> str:
        calls.append(prompt)
        return "OK"

    write, _ = writes("un ciel", "un ciel, 1889")
    assert refine(write, [RULES, ask_critic(model)]).passed == 2
    assert len(calls) == 1


def test_the_critic_must_answer_ok_or_say_what_is_wrong() -> None:
    assert ask_critic(lambda _: " OK\n")("…") == []
    assert ask_critic(lambda _: "clair-obscur : mot rare\n\n")("…") == ["clair-obscur : mot rare"]
    assert ask_critic(lambda _: "")("…") == ["le relecteur n'a rien répondu"]

"""Tests du code de la fiche Saga."""

import pytest
from saga.saga import SagaFailed, Step, run_saga


def make_step(name: str, log: list[str], fails: bool = False) -> Step:
    def run() -> None:
        if fails:
            raise RuntimeError("refusé")
        log.append(f"+{name}")

    return Step(name, run, lambda: log.append(f"-{name}"))


def test_compensation_en_ordre_inverse():
    log: list[str] = []
    steps = [make_step("chambre", log), make_step("acompte", log), make_step("points", log, True)]
    with pytest.raises(SagaFailed) as failure:
        run_saga(steps)
    assert failure.value.failed_step == "points"
    assert log == ["+chambre", "+acompte", "-acompte", "-chambre"]


def test_succes_sans_compensation():
    log: list[str] = []
    run_saga([make_step("chambre", log), make_step("acompte", log)])
    assert log == ["+chambre", "+acompte"]

# Généré depuis la fiche system/data/saga (bloc « saga.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from collections.abc import Callable
from dataclasses import dataclass


@dataclass(frozen=True)
class Step:
    name: str
    run: Callable[[], None]
    compensate: Callable[[], None]


class SagaFailed(Exception):
    def __init__(self, failed_step: str) -> None:
        super().__init__(f"étape « {failed_step} » en échec")
        self.failed_step = failed_step


def run_saga(steps: list[Step]) -> None:
    done: list[Step] = []
    for step in steps:
        try:
            step.run()
        except Exception as error:
            for previous in reversed(done):
                previous.compensate()
            raise SagaFailed(step.name) from error
        done.append(step)

# Généré depuis la fiche ai/agents/evaluator-optimizer (bloc « refine.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from collections.abc import Callable, Sequence
from dataclasses import dataclass

Model = Callable[[str], str]
Writer = Callable[[str, Sequence[str]], str]  # version d'avant, remarques → nouvelle version
Reviewer = Callable[[str], list[str]]  # texte → remarques ; aucune : c'est bon


@dataclass(frozen=True)
class Draft:
    text: str
    passed: int  # combien de relecteurs l'ont acceptée
    problems: tuple[str, ...]

    @property
    def quality(self) -> tuple[int, int]:
        return self.passed, -len(self.problems)


def refine(write: Writer, reviewers: Sequence[Reviewer], max_drafts: int = 3) -> Draft:
    """Les relecteurs vont du moins cher au plus cher. Rend la meilleure version, pas la dernière."""
    best = last = review(write("", ()), reviewers)
    for _ in range(max_drafts - 1):
        if not last.problems:
            break
        last = review(write(last.text, last.problems), reviewers)
        best = max(last, best, key=lambda draft: draft.quality)
    return best


def review(text: str, reviewers: Sequence[Reviewer]) -> Draft:
    for passed, reviewer in enumerate(reviewers):
        if problems := reviewer(text):
            return Draft(text, passed, tuple(problems))  # inutile de payer les suivants
    return Draft(text, len(reviewers), ())

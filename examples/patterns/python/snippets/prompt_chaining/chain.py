# Généré depuis la fiche ai/agents/prompt-chaining (bloc « chain.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from collections.abc import Callable

Model = Callable[[str], str]


def run_step[T](ask: Model, prompt: str, check: Callable[[str], T], attempts: int = 2) -> T:
    """Pose la question, contrôle la réponse. Si elle est refusée, recommence en disant pourquoi."""
    problem = ""
    for _ in range(attempts):
        answer = ask(f"{prompt}\n\nRéponse précédente refusée : {problem}" if problem else prompt)
        try:
            return check(answer)
        except (ValueError, TypeError) as error:
            problem = str(error)
    raise RuntimeError(f"étape abandonnée après {attempts} essais : {problem}")

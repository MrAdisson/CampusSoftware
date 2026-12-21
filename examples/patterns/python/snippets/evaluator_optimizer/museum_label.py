# Généré depuis la fiche ai/agents/evaluator-optimizer (bloc « museum_label.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from evaluator_optimizer.refine import Model, Reviewer


def check_rules(max_words: int, date: str) -> Reviewer:
    def check(text: str) -> list[str]:
        problems = []
        if (count := len(text.split())) > max_words:
            problems.append(f"{count} mots, au lieu de {max_words} au plus")
        if date not in text:
            problems.append(f"la date manque : {date}")
        return problems

    return check


def ask_critic(ask: Model) -> Reviewer:
    def check(text: str) -> list[str]:
        answer = ask(
            "Tu relis une étiquette de musée pour des enfants de 8 ans.\n"
            "Une ligne par phrase difficile : la phrase, puis ce qui gêne.\n"
            "Si tout est clair, réponds seulement OK.\n"
            f"<texte>{text}</texte>"
        )
        lines = [line.strip() for line in answer.splitlines() if line.strip()]
        return [] if lines == ["OK"] else lines or ["le relecteur n'a rien répondu"]

    return check

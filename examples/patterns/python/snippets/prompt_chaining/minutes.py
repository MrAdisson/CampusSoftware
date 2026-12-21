# Généré depuis la fiche ai/agents/prompt-chaining (bloc « minutes.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import json
from dataclasses import asdict, dataclass

from prompt_chaining.chain import Model, run_step


@dataclass(frozen=True)
class Decision:
    what: str
    owner: str
    quote: str


def minutes_email(notes: str, ask: Model) -> str | None:
    # Étape 1 : seulement extraire, dans un format facile à contrôler
    decisions = run_step(
        ask,
        "Liste les décisions prises pendant cette réunion, en JSON : "
        '[{"what": "…", "owner": "…", "quote": "la phrase exacte des notes"}]\n'
        f"<notes>{notes}</notes>",
        check=lambda answer: check_decisions(answer, notes),
    )
    if not decisions:
        return None  # rien à annoncer : on s'arrête, sans second appel

    # Étape 2 : seulement rédiger. Elle ne voit pas les notes, donc ne peut rien y reprendre
    facts = json.dumps([asdict(d) for d in decisions], ensure_ascii=False)
    return run_step(
        ask,
        f"Écris un courriel court aux habitants, avec ces décisions et rien d'autre :\n{facts}",
        check=lambda email: check_email(email, decisions),
    )


def check_decisions(answer: str, notes: str) -> list[Decision]:
    decisions = [Decision(**item) for item in json.loads(answer)]
    for decision in decisions:
        if decision.quote not in notes:
            raise ValueError(f"cette phrase n'est pas dans les notes : « {decision.quote} »")
        if decision.owner not in decision.quote:
            raise ValueError(f"{decision.owner} n'est pas dans la phrase citée")
    return decisions


def check_email(email: str, decisions: list[Decision]) -> str:
    missing = [d.owner for d in decisions if d.owner not in email]
    if missing:
        raise ValueError(f"le courriel oublie : {', '.join(missing)}")
    return email

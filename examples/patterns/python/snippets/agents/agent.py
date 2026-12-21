# Généré depuis la fiche ai/agents/agents (bloc « agent.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import json
from collections import Counter
from collections.abc import Callable
from dataclasses import dataclass
from typing import Literal


@dataclass(frozen=True)
class ToolCall:
    name: str
    input: dict[str, object]


@dataclass(frozen=True)
class Turn:
    """Une réponse du modèle : du texte, et les outils qu'il demande."""

    text: str
    calls: tuple[ToolCall, ...] = ()
    tokens: int = 0


@dataclass(frozen=True)
class Outcome:
    status: Literal["done", "handed_over"]
    reason: str
    history: list[object]


def run_agent(
    goal: str,
    model: Callable[[list[object]], Turn],
    run_tool: Callable[[ToolCall], str],
    what_is_missing: Callable[[], str | None],
    max_turns: int = 10,
    max_tokens: int = 50_000,
) -> Outcome:
    history: list[object] = [goal]
    seen: Counter[str] = Counter()
    spent = 0

    for _ in range(max_turns):
        turn = model(history)
        history.append(turn)
        spent += turn.tokens

        if not turn.calls:  # le modèle dit avoir fini : on vérifie dans les faits
            missing = what_is_missing()
            if missing is None:
                return Outcome("done", turn.text, history)
            history.append(f"Ce n'est pas fini : {missing}")
            continue

        if spent > max_tokens:
            return Outcome("handed_over", "budget dépassé", history)

        for call in turn.calls:
            key = json.dumps([call.name, call.input], sort_keys=True)
            seen[key] += 1
            if seen[key] == 3:
                return Outcome("handed_over", f"tourne en rond sur {call.name}", history)
            history.append(run_tool(call))

    return Outcome("handed_over", f"pas fini après {max_turns} tours", history)

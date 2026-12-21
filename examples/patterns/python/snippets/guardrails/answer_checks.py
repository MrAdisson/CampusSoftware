# Généré depuis la fiche ai/quality/guardrails (bloc « answer_checks.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import re
from collections.abc import Callable
from urllib.parse import urlsplit

FALLBACK = "Je préfère transmettre votre question à la réception, qui vous répondra."


def problems(answer: str, known_prices: set[int], our_sites: set[str]) -> list[str]:
    found = []
    for price in re.findall(r"(\d+)\s*(?:€|euros?)", answer):
        if int(price) not in known_prices:
            found.append(f"prix inconnu : {price}")
    for url in re.findall(r"(?i)(?:https?:)?//[^\s)\"'>]+", answer):
        if urlsplit(url).hostname not in our_sites:
            found.append(f"lien étranger : {url}")
    return found


def safe_answer(
    message: str,
    ask: Callable[[str], str],
    on_topic: Callable[[str], bool],
    known_prices: set[int],
    our_sites: set[str],
    report: Callable[[list[str]], None],
) -> str:
    if len(message) > 2000 or not on_topic(message):
        return "Je réponds seulement aux questions sur votre séjour."
    answer = ask(message)
    found = problems(answer, known_prices, our_sites)
    if found:
        report(found)
        return FALLBACK
    return answer

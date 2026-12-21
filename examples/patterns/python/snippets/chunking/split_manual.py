# Généré depuis la fiche ai/rag/chunking-indexing (bloc « split_manual.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import re
from dataclasses import dataclass, replace

HEADING = re.compile(r"(#{1,6}) (.+)")


@dataclass(frozen=True)
class Chunk:
    source: str  # le fichier d'origine : pour citer, et pour mettre à jour
    path: str  # « Nova 7 > Pannes > Code E18 »
    text: str

    @property
    def to_index(self) -> str:
        return f"{self.path}\n\n{self.text}".strip()


def split_manual(source: str, markdown: str, max_words: int = 200) -> list[Chunk]:
    chunks: list[Chunk] = []
    titles: dict[int, str] = {}  # niveau → titre en cours
    spaced = re.sub(r"(?m)^(#{1,6} .+)$", r"\n\1\n", markdown).strip()

    for block in filter(None, re.split(r"\n\s*\n", spaced)):
        if heading := HEADING.fullmatch(block.strip()):
            level = len(heading[1])
            titles = {n: t for n, t in titles.items() if n < level} | {level: heading[2]}
            continue

        path = " > ".join(titles.values())
        last = chunks[-1] if chunks else None
        if last and last.path == path and words(last.text) + words(block) <= max_words:
            chunks[-1] = replace(last, text=f"{last.text}\n\n{block}")
        else:
            chunks.append(Chunk(source, path, block))  # jamais au milieu d'un paragraphe
    return chunks


def words(text: str) -> int:
    return len(text.split())

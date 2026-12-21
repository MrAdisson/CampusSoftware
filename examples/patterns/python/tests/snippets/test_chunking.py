"""Tests for the code of the Chunking & Indexing page."""

import pytest
from chunking.split_manual import Chunk, split_manual, words
from chunking.sync_index import sync_index

MANUAL = """# Nova 7

Lave-linge 8 kg.

## Pannes
### Code E18
Dans ce cas, coupez l'eau et nettoyez le filtre.

- Fermez le robinet
- Ouvrez la trappe

### Code E22

Appelez le service client.

## Entretien

Une fois par mois, lancez un lavage à vide.
"""


def paths(chunks: list[Chunk]) -> list[str]:
    return [chunk.path for chunk in chunks]


def test_each_chunk_carries_the_titles_above_it():
    chunks = split_manual("nova-7.md", MANUAL)
    assert paths(chunks) == [
        "Nova 7",
        "Nova 7 > Pannes > Code E18",
        "Nova 7 > Pannes > Code E22",
        "Nova 7 > Entretien",
    ]
    e18 = chunks[1]
    assert e18.to_index.startswith("Nova 7 > Pannes > Code E18\n\nDans ce cas")
    assert "trappe" in e18.text


def test_a_skipped_heading_level_does_not_mix_sibling_titles():
    chunks = split_manual("a.md", "# A\n\n### B\n\nb\n\n### C\n\nc\n\n## D\n\nd")
    assert paths(chunks) == ["A > B", "A > C", "A > D"]


def test_a_long_section_is_cut_between_paragraphs_only():
    paragraphs = [f"p{n} " + "mot " * 79 for n in range(5)]
    text = "# Titre\n\n" + "\n\n".join(p.strip() for p in paragraphs)
    chunks = split_manual("a.md", text, max_words=200)
    assert [words(c.text) for c in chunks] == [160, 160, 80]
    assert "\n\n".join(c.text for c in chunks) == text.removeprefix("# Titre\n\n")
    assert set(paths(chunks)) == {"Titre"}


def test_a_huge_paragraph_stays_whole():
    chunks = split_manual("a.md", "mot " * 500, max_words=200)
    assert len(chunks) == 1
    assert chunks[0].to_index.startswith("mot")


def test_an_empty_document_gives_no_chunk():
    assert split_manual("a.md", "# Titre seul") == []
    assert split_manual("a.md", "") == []


class MemoryStore:
    def __init__(self) -> None:
        self.rows: dict[str, tuple[Chunk, list[float]]] = {}

    def ids(self) -> set[str]:
        return set(self.rows)

    def add(self, id: str, chunk: Chunk, vector: list[float]) -> None:
        self.rows[id] = (chunk, vector)

    def delete(self, ids: set[str]) -> None:
        for id in ids:
            del self.rows[id]


@pytest.fixture
def embedded() -> list[str]:
    return []


@pytest.fixture
def embed(embedded):
    def fake(text: str) -> list[float]:
        embedded.append(text)
        return [float(len(text))]

    return fake


def test_running_twice_changes_nothing(embed, embedded):
    store, chunks = MemoryStore(), split_manual("nova-7.md", MANUAL)
    assert sync_index(chunks, store, embed) == (4, 0)
    assert sync_index(chunks, store, embed) == (0, 0)
    assert len(embedded) == 4


def test_only_the_corrected_section_is_computed_again(embed, embedded):
    store = MemoryStore()
    sync_index(split_manual("nova-7.md", MANUAL), store, embed)
    embedded.clear()

    corrected = MANUAL.replace("Une fois par mois", "Deux fois par mois")
    assert sync_index(split_manual("nova-7.md", corrected), store, embed) == (1, 1)
    assert len(embedded) == 1
    texts = [chunk.text for chunk, _ in store.rows.values()]
    assert not any("Une fois par mois" in text for text in texts)


def test_a_withdrawn_document_leaves_the_index(embed):
    store = MemoryStore()
    nova_7, nova_9 = split_manual("nova-7.md", MANUAL), split_manual("nova-9.md", MANUAL)
    sync_index(nova_7 + nova_9, store, embed)
    assert sync_index(nova_9, store, embed) == (0, 4)
    assert {chunk.source for chunk, _ in store.rows.values()} == {"nova-9.md"}


def test_a_failed_reading_does_not_empty_the_index(embed):
    store = MemoryStore()
    sync_index(split_manual("nova-7.md", MANUAL), store, embed)
    with pytest.raises(ValueError):
        sync_index([], store, embed)
    assert len(store.rows) == 4

from dataclasses import dataclass

import pytest

from patterns.gof_behavioral.visitor import (
    Heading,
    HtmlVisitor,
    Image,
    Paragraph,
    WordCountVisitor,
    plain_text,
    to_html,
    visit_all,
)

DOC = [
    Heading(1, "Bienvenue"),
    Paragraph("Un court texte de cinq mots."),
    Image("logo.png", "Logo"),
]


def test_deux_operations_sans_toucher_aux_classes():
    html = "".join(visit_all(DOC, HtmlVisitor()))
    assert (
        html
        == '<h1>Bienvenue</h1><p>Un court texte de cinq mots.</p><img src="logo.png" alt="Logo">'
    )
    assert sum(visit_all(DOC, WordCountVisitor())) == 7


def test_forme_moderne():
    assert [to_html(n) for n in DOC[:1]] == ["<h1>Bienvenue</h1>"]


def test_singledispatch_s_etend_de_l_exterieur():
    assert [plain_text(n) for n in DOC] == [
        "BIENVENUE",
        "Un court texte de cinq mots.",
        "[image : Logo]",
    ]

    @dataclass
    class Video:
        src: str

    with pytest.raises(TypeError, match="Video"):
        plain_text(Video("v.mp4"))
    plain_text.register(Video, lambda node: "[vidéo]")
    assert plain_text(Video("v.mp4")) == "[vidéo]"

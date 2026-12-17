import copy

from patterns.gof_creational.prototype import Block, EmailTemplate, duplicate


def welcome() -> EmailTemplate:
    return EmailTemplate(
        "Bienvenue", "Bienvenue chez nous", [Block("title", "Bonjour !")], ["onboarding"]
    )


def test_la_copie_superficielle_partage_les_blocs():
    original = welcome()
    clone = copy.copy(original)
    clone.blocks[0].content = "On ne vous voit plus !"
    assert original.blocks[0].content == "On ne vous voit plus !"  # le bug


def test_duplicate_rend_une_copie_independante():
    original = welcome()
    reminder = duplicate(original, name="Relance J+7", subject="Vous nous manquez")
    reminder.blocks[0].content = "On ne vous voit plus !"
    reminder.tags.append("relance")
    assert original.blocks[0].content == "Bonjour !"
    assert original.tags == ["onboarding"]
    assert reminder.subject == "Vous nous manquez"

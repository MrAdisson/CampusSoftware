import ast
from dataclasses import dataclass

import pytest

from patterns.gof_behavioral.visitor import (
    Donation,
    Fee,
    Merch,
    ReceiptVisitor,
    TaxVisitor,
    Ticket,
    account,
    receipt,
    tax,
    visit_all,
)

ORDER = [Ticket("rock-25", 8000), Merch("T-shirt", 2500), Donation(500), Fee(150)]
RECEIPT = ["Billet rock-25", "Boutique : T-shirt", "Don, merci !", "Frais de service"]


@dataclass(frozen=True)
class Parking:
    amount: int


def test_chaque_ligne_est_traitee_selon_son_type():
    assert visit_all(ORDER, TaxVisitor()) == [320, 200, 0, 18]


def test_une_autre_operation_passe_par_le_meme_accept():
    assert visit_all(ORDER, ReceiptVisitor()) == RECEIPT


def test_la_forme_moderne_donne_le_meme_resultat():
    assert [tax(line) for line in ORDER] == [320, 200, 0, 18]
    assert sum(tax(line) for line in ORDER) == 538
    assert [account(line) for line in ORDER] == ["billetterie", "boutique", "dons", "services"]


def test_un_type_oublie_leve_une_erreur_a_l_execution():
    with pytest.raises(AssertionError):
        tax(Parking(900))


def test_singledispatch_choisit_selon_le_type_et_s_etend_de_l_exterieur():
    assert [receipt(line) for line in ORDER] == RECEIPT
    with pytest.raises(TypeError, match="Parking"):
        receipt(Parking(900))

    receipt.register(Parking, lambda line: "Parking")
    assert receipt(Parking(900)) == "Parking"


def test_node_visitor_ne_descend_dans_les_enfants_que_si_on_le_demande():
    class Shallow(ast.NodeVisitor):
        def __init__(self):
            self.names = []

        def visit_FunctionDef(self, node):
            self.names.append(node.name)

    class Deep(Shallow):
        def visit_FunctionDef(self, node):
            super().visit_FunctionDef(node)
            self.generic_visit(node)

    tree = ast.parse("def outer():\n    def inner(): ...")
    shallow, deep = Shallow(), Deep()
    shallow.visit(tree)
    deep.visit(tree)
    assert shallow.names == ["outer"]
    assert deep.names == ["outer", "inner"]

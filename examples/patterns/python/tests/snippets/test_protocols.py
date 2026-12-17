"""Tests du code de la fiche Protocols, et de ce qu'elle dit de runtime_checkable."""

from typing import Protocol, runtime_checkable

from protocols.invoice import Billable, Minibar, RoomNights, invoice_total


def test_des_classes_sans_lien_conviennent():
    lines = [RoomNights("Double", 12_000, 3), Minibar("Minibar", (450, 300))]
    assert invoice_total(lines) == 36_750
    assert Billable not in RoomNights.__mro__


def test_runtime_checkable_ne_controle_que_la_presence():
    @runtime_checkable
    class Totals(Protocol):
        def total_cents(self) -> int: ...

    class Wrong:
        def total_cents(self, unexpected, arguments) -> str:
            return "douze"

    assert isinstance(Wrong(), Totals)  # mauvaise signature, acceptée quand même
    assert not isinstance(object(), Totals)

# Généré depuis la fiche patterns/ddd/aggregate (bloc « purchase_order.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass, replace


@dataclass(frozen=True)
class OrderLine:
    product_id: str
    quantity: int
    unit_price_cents: int


def _total(lines: tuple[OrderLine, ...]) -> int:
    return sum(line.quantity * line.unit_price_cents for line in lines)


class PurchaseOrder:
    def __init__(self, id: str, limit_cents: int) -> None:
        self.id = id
        self.limit_cents = limit_cents
        self._lines: tuple[OrderLine, ...] = ()

    @property
    def lines(self) -> tuple[OrderLine, ...]:
        return self._lines  # un tuple : rien à modifier de l'extérieur

    @property
    def total_cents(self) -> int:
        return _total(self._lines)

    def add_line(self, product_id: str, quantity: int, unit_price_cents: int) -> None:
        self._apply(self._lines + (OrderLine(product_id, quantity, unit_price_cents),))

    def change_quantity(self, product_id: str, quantity: int) -> None:
        self._apply(
            tuple(
                replace(line, quantity=quantity) if line.product_id == product_id else line
                for line in self._lines
            )
        )

    def _apply(self, lines: tuple[OrderLine, ...]) -> None:
        if any(line.quantity <= 0 for line in lines):
            raise ValueError("quantité invalide")
        if _total(lines) > self.limit_cents:
            raise ValueError(f"plafond dépassé : {_total(lines)} > {self.limit_cents}")
        self._lines = lines

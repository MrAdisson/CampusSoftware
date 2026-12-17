# Généré depuis la fiche patterns/enterprise/active-record (bloc « room.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import sqlite3
from dataclasses import dataclass
from datetime import date, timedelta
from typing import ClassVar, Self


@dataclass
class Room:
    number: int
    state: str  # "occupied", "vacated" ou "clean"
    cleaned_on: date

    db: ClassVar[sqlite3.Connection]  # partagée par toutes les chambres

    @classmethod
    def find(cls, number: int) -> Self | None:
        row = cls.db.execute("SELECT * FROM rooms WHERE number = ?", (number,)).fetchone()
        return cls(row[0], row[1], date.fromisoformat(row[2])) if row else None

    def save(self) -> None:
        with self.db:
            self.db.execute(
                "INSERT INTO rooms VALUES (?, ?, ?) ON CONFLICT (number) "
                "DO UPDATE SET state = excluded.state, cleaned_on = excluded.cleaned_on",
                (self.number, self.state, self.cleaned_on.isoformat()),
            )

    def needs_cleaning(self, today: date) -> bool:
        return self.state == "vacated" or today - self.cleaned_on > timedelta(days=3)

    def mark_clean(self, today: date) -> None:
        self.state, self.cleaned_on = "clean", today
        self.save()

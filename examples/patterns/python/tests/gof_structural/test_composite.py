from patterns.gof_structural.composite import Area, Seat, Section


def row(name: str, size: int, booked: int = 0) -> Section:
    return Section(f"Rang {name}", [Seat(f"{name}{i + 1}", i < booked) for i in range(size)])


def test_les_operations_se_propagent_recursivement():
    pit = Section("Fosse", [row("A", 10, 10), row("B", 10, 5)])
    balcony = Section("Balcon", [row("M", 8), Seat("PMR-1")])
    hall: Area = Section("Salle", [pit, balcony])
    assert hall.capacity() == 29
    assert hall.available() == 14


def test_une_feuille_s_utilise_comme_un_arbre():
    areas: list[Area] = [Seat("X", booked=True), row("Z", 4)]
    assert [a.available() for a in areas] == [0, 4]

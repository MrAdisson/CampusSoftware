from patterns.gof_behavioral.mediator import (
    CategoryChosen,
    CategoryFilter,
    ScreenEvent,
    Seat,
    SeatMap,
    SeatPicker,
    SelectionChanged,
)

SEATS = [Seat(id, "gold", 6000) for id in ("A1", "A2", "A3", "A4", "A5")]
SEATS += [Seat(id, "silver", 3500) for id in ("B1", "B2")]


def test_choisir_une_place_met_a_jour_le_compteur_et_le_bouton():
    screen = SeatPicker(SEATS, lambda ids: None)
    assert not screen.button.enabled

    screen.map.click("A1")
    screen.map.click("A2")
    assert (screen.counter.count, screen.counter.total_cents) == (2, 12_000)
    assert screen.button.enabled

    screen.map.click("A1")  # un second clic retire la place
    assert screen.counter.total_cents == 6000


def test_changer_de_categorie_agit_sur_le_plan_le_compteur_et_le_bouton():
    screen = SeatPicker(SEATS, lambda ids: None)
    screen.map.click("A1")
    screen.filter.choose("silver")
    assert [s.id for s in screen.map.visible] == ["B1", "B2"]
    assert screen.counter.count == 0
    assert not screen.button.enabled


def test_au_dela_de_4_places_le_bouton_se_desactive():
    screen = SeatPicker(SEATS, lambda ids: None)
    for seat_id in ("A1", "A2", "A3", "A4"):
        screen.map.click(seat_id)
    assert screen.button.enabled
    screen.map.click("A5")
    assert not screen.button.enabled


def test_le_bouton_reserve_la_selection_sans_connaitre_le_plan():
    booked: list[list[str]] = []
    screen = SeatPicker(SEATS, booked.append)
    screen.button.click()  # désactivé : rien ne part
    screen.map.click("A2")
    screen.button.click()
    assert booked == [["A2"]]


def test_un_composant_se_teste_seul_avec_un_faux_mediateur():
    events: list[ScreenEvent] = []
    CategoryFilter(events.append).choose("silver")
    seat_map = SeatMap(SEATS, events.append)
    seat_map.show("gold")  # ordre du médiateur : pas de signal en retour
    seat_map.click("A1")
    assert events == [CategoryChosen("silver"), SelectionChanged()]

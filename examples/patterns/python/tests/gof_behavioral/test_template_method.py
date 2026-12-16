import pytest

from patterns.gof_behavioral.template_method import (
    AddressBookImport,
    Attendee,
    AttendeeImport,
    CsvImport,
    Report,
    import_attendees,
    parse_address_book,
    parse_csv,
)

CSV = """Ada Lovelace;ada@example.com
Alan Turing;ALAN@example.com
Grace Hopper;grace.example.com
Ada L.;ada@example.com"""

ADDRESS_BOOK = (
    "Ada Lovelace <ada@example.com>, Alan Turing <ALAN@example.com>, "
    "Grace Hopper <grace.example.com>, Ada L. <ada@example.com>"
)

EXPECTED = Report(
    accepted=[
        Attendee("Ada Lovelace", "ada@example.com"),
        Attendee("Alan Turing", "alan@example.com"),
    ],
    rejected=["Grace Hopper : adresse invalide", "Ada L. : doublon"],
)


def test_deux_formats_les_memes_etapes_le_meme_rapport():
    assert CsvImport().run(CSV) == EXPECTED
    assert AddressBookImport([]).run(ADDRESS_BOOK) == EXPECTED


def test_le_hook_redefini_est_appele_a_la_fin():
    to_partner = []
    AddressBookImport(to_partner).run(ADDRESS_BOOK)
    assert to_partner == EXPECTED.rejected


def test_la_classe_de_base_appelle_la_sous_classe_dans_un_ordre_fixe():
    calls = []

    class Spy(AttendeeImport):
        def _parse(self, raw):
            calls.append("parse")
            return []

        def _on_imported(self, report):
            calls.append("on_imported")

    Spy().run("")
    assert calls == ["parse", "on_imported"]


def test_par_composition_meme_rapport_la_lecture_est_un_parametre():
    assert import_attendees(CSV, parse_csv) == EXPECTED
    assert import_attendees(ADDRESS_BOOK, parse_address_book) == EXPECTED


def test_une_ligne_sans_adresse_est_signalee_pas_perdue():
    report = import_attendees("Ada Lovelace", parse_csv)
    assert report.rejected == ["Ada Lovelace : adresse invalide"]


def test_une_etape_abstraite_oubliee_empeche_de_creer_l_objet():
    class Incomplete(AttendeeImport):
        pass

    with pytest.raises(TypeError):
        Incomplete()


def test_final_n_est_pas_verifie_a_l_execution():
    class Shortcut(CsvImport):
        def run(self, raw):
            return Report(accepted=self._parse(raw))  # plus aucun contrôle

    assert len(Shortcut().run(CSV).accepted) == 4


def test_une_etape_appelee_dans_le_constructeur_voit_un_objet_a_moitie_construit():
    class Eager:
        def __init__(self):
            self.label = self.describe()  # trop tôt

    class Csv(Eager):
        def __init__(self):
            super().__init__()
            self.separator = ";"

        def describe(self):
            return f"séparateur {self.separator}"

    with pytest.raises(AttributeError):
        Csv()

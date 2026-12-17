from collections.abc import Callable
from datetime import date, datetime

import pytest

from patterns.principles.solid_lsp import BrokenClubPool, ClubPool, RoomPool, SeatPool, book_group


# #region contract-test
def check_contract(create: Callable[[], SeatPool]) -> None:
    """Le contrat, écrit une fois, et vérifié sur chaque implémentation."""
    for n in range(1, create().bookable() + 1):
        pool = create()
        before = pool.remaining()
        pool.reserve(n)  # ne doit pas lever d'exception
        assert pool.remaining() == before - n


@pytest.mark.parametrize("create", [lambda: RoomPool(10), lambda: ClubPool(RoomPool(10))])
def test_contrat_tenu(create):
    check_contract(create)


def test_contrat_trahi_par_broken_club_pool():
    with pytest.raises(ValueError, match="4 places au maximum"):
        check_contract(lambda: BrokenClubPool(RoomPool(10)))


# #endregion contract-test


def test_l_appelant_obtient_une_reponse_claire_avec_les_contingents_fideles():
    assert book_group(RoomPool(10), 6) is True
    assert book_group(ClubPool(RoomPool(10)), 6) is False
    assert book_group(ClubPool(RoomPool(10)), 4) is True


def test_l_appelant_recoit_une_erreur_imprevue_avec_le_contingent_infidele():
    with pytest.raises(ValueError):
        book_group(BrokenClubPool(RoomPool(10)), 6)


# #region stdlib
def test_un_datetime_est_une_date_qu_on_ne_peut_pas_comparer_a_une_date():
    day: date = date(2026, 6, 1)
    concert: date = datetime(2026, 6, 2, 20, 0)
    assert isinstance(concert, date)
    with pytest.raises(TypeError):
        sorted([day, concert])


# #endregion stdlib

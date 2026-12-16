import copy

from patterns.gof_creational.prototype import PriceTier, TourDate, next_date


def paris() -> TourDate:
    return TourDate("Paris", "2027-06-21", 1200, [PriceTier("standard", 4500)], ["jazz"])


def test_la_copie_superficielle_partage_les_tarifs():
    original = paris()
    shallow = copy.copy(original)
    shallow.tiers[0].price = 3900
    assert original.tiers[0].price == 3900  # le bug : Paris a changé aussi


def test_copie_profonde_et_changements():
    original = paris()
    lyon = next_date(original, city="Lyon", date="2027-07-02", capacity=800)
    lyon.tiers[0].price = 3900
    lyon.tags.append("plein air")
    assert original.tiers[0].price == 4500
    assert original.tags == ["jazz"]
    assert (lyon.city, lyon.capacity) == ("Lyon", 800)

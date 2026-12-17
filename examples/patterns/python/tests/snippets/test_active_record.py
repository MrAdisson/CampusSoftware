"""Tests for the code of the Active Record page."""

import sqlite3
from datetime import date

import pytest
from active_record.room import Room

TODAY = date(2026, 7, 14)


@pytest.fixture(autouse=True)
def database():
    Room.db = sqlite3.connect(":memory:")
    Room.db.execute("CREATE TABLE rooms (number INT PRIMARY KEY, state TEXT, cleaned_on TEXT)")


def test_an_object_saves_and_finds_itself():
    Room(204, "vacated", date(2026, 7, 13)).save()
    room = Room.find(204)
    assert room == Room(204, "vacated", date(2026, 7, 13))
    assert Room.find(999) is None


def test_the_business_rule_lives_on_the_row():
    assert Room(204, "vacated", TODAY).needs_cleaning(TODAY)
    assert Room(204, "occupied", date(2026, 7, 10)).needs_cleaning(TODAY)
    assert not Room(204, "occupied", date(2026, 7, 11)).needs_cleaning(TODAY)


def test_mark_clean_is_saved():
    Room(204, "vacated", date(2026, 7, 13)).save()
    Room.find(204).mark_clean(TODAY)
    assert Room.find(204) == Room(204, "clean", TODAY)

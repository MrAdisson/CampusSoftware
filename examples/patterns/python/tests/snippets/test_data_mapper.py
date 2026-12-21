"""Tests for the code of the Data Mapper page, against a real SQLite database."""

import sqlite3

import pytest
from data_mapper.recipe import Quantity, Recipe
from data_mapper.recipe_mapper import SCHEMA, RecipeMapper

PIE = Recipe(
    "apple-pie", "Apple pie", 4, {"flour": Quantity(200, "g"), "apples": Quantity(3, "pieces")}
)


@pytest.fixture
def conn():
    conn = sqlite3.connect(":memory:")
    conn.executescript(SCHEMA)
    yield conn
    conn.close()


def test_the_rule_needs_no_database():
    bigger = PIE.scaled_to(6)
    assert bigger.servings == 6
    assert bigger.ingredients["flour"] == Quantity(300, "g")
    assert PIE.ingredients["flour"] == Quantity(200, "g")


def test_what_is_saved_comes_back_identical_and_in_order(conn):
    mapper = RecipeMapper(conn)
    mapper.save(PIE)
    found = mapper.find("apple-pie")
    assert found == PIE
    assert list(found.ingredients) == ["flour", "apples"]
    assert mapper.find("unknown") is None


def test_saving_again_replaces_the_ingredients(conn):
    mapper = RecipeMapper(conn)
    mapper.save(PIE)
    lighter = Recipe("apple-pie", "Light pie", 4, {"apples": Quantity(5, "pieces")})
    mapper.save(lighter)
    assert mapper.find("apple-pie") == lighter
    assert conn.execute("SELECT count(*) FROM ingredients").fetchone() == (1,)


def test_a_failed_save_leaves_the_previous_version(conn):
    mapper = RecipeMapper(conn)
    mapper.save(PIE)
    broken = Recipe("apple-pie", "Broken", 4, {"flour": Quantity(None, "g")})
    with pytest.raises(sqlite3.IntegrityError):
        mapper.save(broken)
    assert mapper.find("apple-pie") == PIE

"""Tests for the code of the Discriminated Unions page."""

import pytest
from discriminated_unions.room_search import Failure, Idle, Loading, Success, describe


def test_each_state_uses_its_own_data():
    assert describe(Success(["204", "310"])).startswith("2")
    assert "timeout" in describe(Failure("timeout"))
    assert describe(Idle()) != describe(Loading())


def test_an_unknown_state_fails_at_runtime():
    with pytest.raises(AssertionError):
        describe("partial")

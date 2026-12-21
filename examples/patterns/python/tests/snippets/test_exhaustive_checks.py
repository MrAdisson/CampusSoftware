"""Tests for the code of the Exhaustiveness Checking page."""

import pytest
from exhaustive_checks.parcel import ParcelStatus, can_change_address


def test_only_a_parcel_in_preparation_can_change_address():
    assert [s for s in ParcelStatus if can_change_address(s)] == [ParcelStatus.PREPARING]


def test_an_unknown_status_fails_at_runtime():
    with pytest.raises(AssertionError):
        can_change_address("lost")

"""Tests du code de la fiche Plugin : un point d'entrée est découvert, puis chargé à la demande."""

import sys
import types
from importlib.metadata import EntryPoint

import pytest
from plugin.exporters import load_exporter


class FecExporter:
    def export(self, entries: list[tuple[str, int]]) -> str:
        return "\n".join(f"{account}|{cents}" for account, cents in entries)


def entry(name: str, value: str) -> EntryPoint:
    return EntryPoint(name=name, value=value, group="hotel.exporters")


def test_seul_le_plugin_demande_est_importe(monkeypatch):
    module = types.ModuleType("hotel_fec")
    module.FecExporter = FecExporter
    monkeypatch.setitem(sys.modules, "hotel_fec", module)
    available = [entry("fec", "hotel_fec:FecExporter"), entry("casse", "module_absent:X")]
    assert load_exporter("fec", available).export([("706", 36_000)]) == "706|36000"
    with pytest.raises(ModuleNotFoundError):
        load_exporter("casse", available)


def test_un_format_inconnu_liste_les_plugins_installes():
    with pytest.raises(LookupError, match=r"installés : \['fec'\]"):
        load_exporter("sage", [entry("fec", "hotel_fec:FecExporter")])

"""Tests for the code of the Autonomous Agents page. The model is a script, the loop is real."""

from agents.agent import Outcome, ToolCall, Turn, run_agent


class Parcel:
    """The real state, which the agent changes only through its tools."""

    def __init__(self):
        self.position: str | None = None
        self.calls: list[str] = []

    def run_tool(self, call: ToolCall) -> str:
        self.calls.append(call.name)
        if call.name == "track_parcel":
            self.position = "chez la voisine"
        return f"résultat de {call.name}"

    def what_is_missing(self) -> str | None:
        return None if self.position else "la position du colis"


def scripted(*turns: Turn):
    left = list(turns)
    seen: list[int] = []

    def model(history: list[object]) -> Turn:
        seen.append(len(history))
        return left.pop(0) if len(left) > 1 else left[0]

    return model, seen


def run(parcel: Parcel, *turns: Turn, **limits: int) -> Outcome:
    model, _ = scripted(*turns)
    return run_agent("Où est mon colis ?", model, parcel.run_tool, parcel.what_is_missing, **limits)


FIND = Turn("", (ToolCall("find_order", {"id": "C-1"}),))
TRACK = Turn("", (ToolCall("track_parcel", {"id": "P-1"}),))
FINISHED = Turn("Il est chez la voisine.")


def test_it_uses_tools_until_the_goal_is_reached():
    parcel = Parcel()
    outcome = run(parcel, FIND, TRACK, FINISHED)
    assert (outcome.status, outcome.reason) == ("done", "Il est chez la voisine.")
    assert parcel.calls == ["find_order", "track_parcel"]


def test_the_model_reads_the_whole_history_at_each_turn():
    parcel = Parcel()
    model, seen = scripted(FIND, TRACK, FINISHED)
    run_agent("but", model, parcel.run_tool, parcel.what_is_missing)
    assert seen == [1, 3, 5]


def test_saying_it_is_finished_is_not_enough():
    parcel = Parcel()
    outcome = run(parcel, FINISHED, TRACK, FINISHED)
    assert outcome.status == "done"
    assert "la position du colis" in str(outcome.history[2])


def test_it_never_claims_success_when_the_check_keeps_failing():
    outcome = run(Parcel(), FINISHED, max_turns=4)
    assert outcome.status == "handed_over"
    assert "4" in outcome.reason


def test_the_same_call_three_times_hands_over_without_running_it_again():
    parcel = Parcel()
    outcome = run(parcel, FIND)
    assert outcome.status == "handed_over"
    assert "find_order" in outcome.reason
    assert parcel.calls == ["find_order", "find_order"]


def test_beyond_the_budget_no_more_tool_is_run():
    parcel = Parcel()
    costly = Turn("", (ToolCall("find_order", {"id": "C-1"}),), tokens=600)
    outcome = run(parcel, costly, Turn("", TRACK.calls, tokens=600), max_tokens=1000)
    assert outcome.status == "handed_over"
    assert parcel.calls == ["find_order"]


def test_handing_over_keeps_what_was_found():
    outcome = run(Parcel(), FIND)
    assert "résultat de find_order" in outcome.history

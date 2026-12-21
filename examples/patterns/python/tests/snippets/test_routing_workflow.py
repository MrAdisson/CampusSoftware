import pytest
from routing_workflow.routing import Route, build_router, choose_route


def never(_: str) -> str:
    raise AssertionError("the model must not be called")


@pytest.mark.parametrize(
    ("answer", "expected"),
    [
        ("waste", Route.WASTE),
        (" Document\n", Route.DOCUMENT),
        ("I think it is waste", Route.PERSON),
        ("swimming_pool", Route.PERSON),
        ("", Route.PERSON),
    ],
)
def test_an_unexpected_answer_goes_to_a_person(answer: str, expected: Route) -> None:
    assert choose_route("Ma poubelle n'a pas été ramassée", lambda _: answer) is expected


def test_a_case_number_does_not_need_the_model() -> None:
    assert choose_route("Où en est DOS-48213 ?", never) is Route.FOLLOW_UP


def test_the_message_goes_to_its_handler_and_the_route_is_recorded() -> None:
    seen: list[tuple[Route, str]] = []
    handlers = {route: (lambda message, route=route: f"{route}: {message}") for route in Route}
    handle = build_router(handlers, lambda _: "waste", lambda *entry: seen.append(entry))

    assert handle("conteneur cassé") == "waste: conteneur cassé"
    assert seen == [(Route.WASTE, "conteneur cassé")]


def test_a_forgotten_route_is_seen_at_startup() -> None:
    with pytest.raises(ValueError, match="person"):
        build_router({r: str for r in Route if r is not Route.PERSON}, never, lambda *_: None)


def test_the_totals_of_the_page() -> None:
    table = [[46, 0, 4], [1, 36, 3], [3, 2, 5]]
    assert [sum(row) for row in table] == [50, 40, 10]
    assert sum(table[i][i] for i in range(3)) == 87

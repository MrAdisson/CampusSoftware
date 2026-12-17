"""Tests du code de la fiche Middleware / Pipeline."""

from middleware.pipeline import Handler, Middleware, Req, Res, pipeline, require_token


def test_le_premier_de_la_liste_est_la_couche_exterieure():
    log: list[str] = []

    def layer(name: str) -> Middleware:
        def wrap(next_: Handler) -> Handler:
            def handle(req: Req) -> Res:
                log.append(f"→ {name}")
                res = next_(req)
                log.append(f"← {name}")
                return res

            return handle

        return wrap

    pipeline([layer("A"), layer("B")], lambda req: Res(200, "ok"))(Req("/"))
    assert log == ["→ A", "→ B", "← B", "← A"]


def test_court_circuit():
    app = pipeline([require_token("secret")], lambda req: Res(200, "factures"))
    assert app(Req("/factures")).status == 401
    assert app(Req("/factures", token="secret")).body == "factures"

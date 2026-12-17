"""Builder · une requête HTTP : une URL obligatoire, puis des options.

En Python, les arguments nommés et les valeurs par défaut rendent le Builder de Bloch
inutile (Rhodes). On garde ses deux bénéfices : un objet immuable, validé à la création.
"""

import re
from dataclasses import dataclass, field, replace
from types import MappingProxyType
from typing import Literal

Method = Literal["GET", "POST", "PUT", "DELETE"]


# #region pythonic
@dataclass(frozen=True, kw_only=True)
class HttpRequest:
    url: str
    method: Method = "GET"
    headers: MappingProxyType[str, str] = field(default_factory=lambda: MappingProxyType({}))
    body: str | None = None
    timeout_ms: int = 30_000

    def __post_init__(self) -> None:
        # La validation que ferait build(), au moment de la création.
        if not re.match(r"https?://", self.url):
            raise ValueError(f"URL invalide : {self.url}")
        if self.timeout_ms <= 0:
            raise ValueError("délai invalide")


req = HttpRequest(
    url="https://api.example.com/orders",
    method="POST",
    headers=MappingProxyType({"authorization": "Bearer t0k3n"}),
    body='{"id": "o-1"}',
    timeout_ms=5_000,
)
retry = replace(req, timeout_ms=10_000)  # une variante, sans toucher à l'original
# #endregion pythonic

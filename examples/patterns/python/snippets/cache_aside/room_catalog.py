# Généré depuis la fiche system/data/cache-aside (bloc « room_catalog.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import time
from collections.abc import Callable


class RoomCatalog:
    def __init__(
        self,
        load_from_db: Callable[[str], dict],
        save_to_db: Callable[[str, dict], None],
        ttl_s: float = 600,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self._load = load_from_db
        self._save = save_to_db
        self._ttl = ttl_s
        self._clock = clock
        self._cache: dict[str, tuple[float, dict]] = {}  # en vrai : Redis, Memcached

    def room_type(self, code: str) -> dict:
        hit = self._cache.get(code)
        if hit and hit[0] > self._clock():
            return hit[1]
        value = self._load(code)  # échec de cache : on lit la base
        self._cache[code] = (self._clock() + self._ttl, value)
        return value

    def update_room_type(self, code: str, value: dict) -> None:
        self._save(code, value)  # d'abord la base…
        self._cache.pop(code, None)  # …puis l'invalidation

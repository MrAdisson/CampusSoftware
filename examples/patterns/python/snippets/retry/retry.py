# Généré depuis la fiche system/resilience/retry (bloc « retry.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import random
import time
from collections.abc import Callable


def retry[T](
    call: Callable[[], T],
    *,
    max_attempts: int,
    base_s: float,
    max_delay_s: float,
    is_retryable: Callable[[Exception], bool],
    sleep: Callable[[float], None] = time.sleep,
    rand: Callable[[], float] = random.random,
) -> T:
    attempt = 0
    while True:
        try:
            return call()
        except Exception as error:
            if not is_retryable(error) or attempt + 1 >= max_attempts:
                raise
            cap = min(max_delay_s, base_s * 2**attempt)
            sleep(rand() * cap)  # Full Jitter
            attempt += 1

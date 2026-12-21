# Généré depuis la fiche patterns/idioms-ts/exhaustive-checks (bloc « parcel.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from enum import Enum
from typing import assert_never


class ParcelStatus(Enum):
    PREPARING = "preparing"
    IN_TRANSIT = "in-transit"
    AT_PICKUP_POINT = "at-pickup-point"
    DELIVERED = "delivered"
    RETURNED = "returned"


def can_change_address(status: ParcelStatus) -> bool:
    match status:
        case ParcelStatus.PREPARING:
            return True
        case (
            ParcelStatus.IN_TRANSIT
            | ParcelStatus.AT_PICKUP_POINT
            | ParcelStatus.DELIVERED
            | ParcelStatus.RETURNED
        ):
            return False
        case _:
            assert_never(status)

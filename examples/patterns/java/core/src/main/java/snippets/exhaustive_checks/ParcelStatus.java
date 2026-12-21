// Généré depuis la fiche patterns/idioms-ts/exhaustive-checks (bloc « ParcelStatus.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.exhaustive_checks;

public enum ParcelStatus {
    PREPARING,
    IN_TRANSIT,
    AT_PICKUP_POINT,
    DELIVERED,
    RETURNED;

    public boolean canChangeAddress() {
        return switch (this) { // pas de default : un statut oublié ne compile pas
            case PREPARING -> true;
            case IN_TRANSIT, AT_PICKUP_POINT, DELIVERED, RETURNED -> false;
        };
    }
}

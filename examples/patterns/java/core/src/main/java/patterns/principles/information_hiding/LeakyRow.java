package patterns.principles.information_hiding;

// #region leaky
/** Le champ est privé, mais le getter livre la décision : une case par place, la case 0 = place 1. */
public final class LeakyRow {
    private final boolean[] sold;

    public LeakyRow(int size) {
        this.sold = new boolean[size];
    }

    public boolean[] getSold() {
        return sold;
    }

    // Chez l'appelant : le tableau et son décalage d'indice font désormais partie du contrat.
    static boolean isFreeFromOutside(LeakyRow row, int seat) {
        return !row.getSold()[seat - 1];
    }
}
// #endregion leaky

package patterns.principles.information_hiding;

import java.util.BitSet;
import java.util.HashSet;
import java.util.Set;

/*
 * Masquage d'information · Billetterie : une rangée de places numérotées à partir de 1.
 * La décision à cacher : comment on retient les places vendues.
 */
// #region hidden
/** Ce que les autres modules connaissent : des questions et des actions, aucun format. */
public interface SeatRow {
    boolean isFree(int seat);

    /** Renvoie false si la place n'existe pas ou est déjà vendue. */
    boolean sell(int seat);

    int freeCount();

    static SeatRow of(int size) {
        return new SetSeatRow(size);
    }
}

/** Première décision : un ensemble des places vendues. Classe invisible hors du package. */
final class SetSeatRow implements SeatRow {
    private final int size;
    private final Set<Integer> sold = new HashSet<>();

    SetSeatRow(int size) {
        this.size = size;
    }

    @Override
    public boolean isFree(int seat) {
        return seat >= 1 && seat <= size && !sold.contains(seat);
    }

    @Override
    public boolean sell(int seat) {
        return isFree(seat) && sold.add(seat);
    }

    @Override
    public int freeCount() {
        return size - sold.size();
    }
}
// #endregion hidden

// #region swapped
/** La décision change (un bit par place) ; SeatRow et tous ses appelants restent tels quels. */
final class CompactSeatRow implements SeatRow {
    private final int size;
    private final BitSet sold = new BitSet();

    CompactSeatRow(int size) {
        this.size = size;
    }

    @Override
    public boolean isFree(int seat) {
        return seat >= 1 && seat <= size && !sold.get(seat);
    }

    @Override
    public boolean sell(int seat) {
        if (!isFree(seat)) return false;
        sold.set(seat);
        return true;
    }

    @Override
    public int freeCount() {
        return size - sold.cardinality();
    }
}
// #endregion swapped

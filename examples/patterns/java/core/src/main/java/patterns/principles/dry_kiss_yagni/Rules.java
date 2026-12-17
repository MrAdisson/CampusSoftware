package patterns.principles.dry_kiss_yagni;

import java.util.List;

/**
 * DRY · Billetterie : une règle écrite deux fois sans se ressembler (frais de service),
 * puis deux règles qui se ressemblent sans être la même (remboursement et échange).
 */
public final class Rules {
    private Rules() {}

    private static long sum(List<Long> prices) {
        return prices.stream().mapToLong(Long::longValue).sum();
    }

    // #region duplicated
    /** Panier : 5 % de frais, arrondis billet par billet. */
    public static long cartFees(List<Long> prices) {
        return prices.stream().mapToLong(cents -> Math.round(cents * 0.05)).sum();
    }

    /** Facture, écrite par quelqu'un d'autre : un vingtième du total. */
    public static long invoiceFees(List<Long> prices) {
        return Math.round(sum(prices) / 20.0);
    }
    // #endregion duplicated

    // #region single
    /** La seule définition des frais : le taux, l'assiette ET l'arrondi. */
    public static long serviceFees(List<Long> prices) {
        return Math.round(sum(prices) * 5 / 100.0);
    }

    public static long cartTotal(List<Long> prices) {
        return Invoice.of(prices).total();
    }

    public record Invoice(long subtotal, long fees) {
        public static Invoice of(List<Long> prices) {
            return new Invoice(sum(prices), serviceFees(prices));
        }

        public long total() {
            return subtotal + fees;
        }
    }
    // #endregion single

    public enum Change { REFUND, EXCHANGE }

    // #region flags
    /** Deux règles réunies parce qu'elles disaient toutes deux « 14 jours avant ». */
    public static boolean canChange(
            Change kind,
            int daysBefore,
            boolean eventCancelled, // ne sert qu'au remboursement
            boolean isMember) { // ne sert qu'à l'échange
        if (kind == Change.REFUND && eventCancelled) return true;
        int deadline = kind == Change.EXCHANGE && isMember ? 2 : 14;
        return daysBefore >= deadline;
    }
    // #endregion flags

    // #region inlined
    public static boolean canRefund(int daysBefore, boolean eventCancelled) {
        return eventCancelled || daysBefore >= 14;
    }

    public static boolean canExchange(int daysBefore, boolean isMember) {
        return daysBefore >= (isMember ? 2 : 14);
    }
    // #endregion inlined
}

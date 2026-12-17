package patterns.principles.solid_isp;

import java.util.HashSet;
import java.util.Set;

/**
 * Ségrégation des interfaces · Billetterie : le guichet vend et rembourse, le portique
 * à l'entrée ne fait que contrôler. Le même objet sert les deux.
 */
public final class TicketOffices {
    private TicketOffices() {}

    // #region before
    /** Une seule interface, calquée sur tout ce que sait faire le guichet. */
    public interface TicketOffice {
        String sell(String event);

        void refund(String code);

        boolean scan(String code);
    }

    /** Le portique ne contrôle que des billets, mais il dépend aussi de la vente. */
    public static String openGateBefore(TicketOffice office, String code) {
        return office.scan(code) ? "ouvert" : "fermé";
    }
    // #endregion before

    // #region clients
    /** Ce dont le portique a besoin, écrit à côté du portique. */
    @FunctionalInterface
    public interface TicketScanner {
        boolean scan(String code);
    }

    public static String openGate(TicketScanner scanner, String code) {
        return scanner.scan(code) ? "ouvert" : "fermé";
    }

    /** Un échange rembourse puis revend : ce client a besoin des deux méthodes. */
    public interface TicketDesk {
        String sell(String event);

        void refund(String code);
    }

    public static String exchange(TicketDesk desk, String code, String newEvent) {
        desk.refund(code);
        return desk.sell(newEvent);
    }
    // #endregion clients

    // #region office
    /** Une seule classe sert les deux clients : elle déclare les deux interfaces. */
    public static final class BoxOffice implements TicketScanner, TicketDesk {
        private final Set<String> valid = new HashSet<>();
        private int sold = 0;

        @Override
        public String sell(String event) {
            String code = event + "-" + ++sold;
            valid.add(code);
            return code;
        }

        @Override
        public void refund(String code) {
            if (!valid.remove(code)) {
                throw new IllegalArgumentException("Billet non remboursable : " + code);
            }
        }

        /** Un billet ne passe qu'une fois. */
        @Override
        public boolean scan(String code) {
            return valid.remove(code);
        }
    }
    // #endregion office
}

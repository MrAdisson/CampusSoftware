package patterns.gof_behavioral.state;

/**
 * State · Billetterie : une commande change de comportement selon son état.
 * en attente → payée → utilisée ; annuler donne « annulée » (non payée) ou « remboursée » (payée).
 */
public final class Orders {
    private Orders() {}

    // #region state
    /** Chaque état décide de ce que veut dire chaque action, et de l'état suivant. */
    public enum OrderState {
        PENDING("en attente") {
            @Override OrderState pay() { return PAID; }

            @Override OrderState cancel() { return CANCELLED; }
        },
        PAID("payée") {
            @Override OrderState cancel() { return REFUNDED; } // annuler une commande payée = rembourser

            @Override OrderState scan() { return USED; }
        },
        USED("utilisée"),
        CANCELLED("annulée"),
        REFUNDED("remboursée");

        final String label;

        OrderState(String label) { this.label = label; }

        // Par défaut, tout est refusé : un état n'écrit que ce qu'il autorise.
        OrderState pay() { throw refuse("paiement"); }

        OrderState cancel() { throw refuse("annulation"); }

        OrderState scan() { throw refuse("scan"); }

        private IllegalStateException refuse(String action) {
            return new IllegalStateException(action + " impossible : commande " + label);
        }
    }

    /** Le contexte : il délègue à son état courant, puis le remplace par celui qui est renvoyé. */
    public static final class Order {
        private OrderState state = OrderState.PENDING;

        public void pay() { state = state.pay(); }

        public void cancel() { state = state.cancel(); }

        public void scan() { state = state.scan(); }

        public String status() { return state.label; }
    }
    // #endregion state
}

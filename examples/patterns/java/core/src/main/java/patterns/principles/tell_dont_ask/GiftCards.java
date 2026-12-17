package patterns.principles.tell_dont_ask;

import java.time.LocalDate;

/**
 * Tell, Don't Ask · Billetterie : payer une commande avec une carte cadeau.
 * La carte couvre ce qu'elle peut ; le reste se paie autrement. Expirée, elle ne couvre rien.
 */
public final class GiftCards {
    private GiftCards() {}

    // #region before
    /** Un « sac de données » : des getters, un setter, aucune règle. */
    public static final class OpenCard {
        private long balanceCents;
        private final LocalDate expiresOn;

        public OpenCard(long balanceCents, LocalDate expiresOn) {
            this.balanceCents = balanceCents;
            this.expiresOn = expiresOn;
        }

        public long getBalanceCents() {
            return balanceCents;
        }

        public void setBalanceCents(long balanceCents) {
            this.balanceCents = balanceCents;
        }

        public LocalDate getExpiresOn() {
            return expiresOn;
        }
    }

    /** Le site interroge la carte, décide, puis modifie son solde. */
    public static long payOnline(OpenCard card, long totalCents, LocalDate today) {
        if (today.isAfter(card.getExpiresOn())) return 0;
        long covered = Math.min(card.getBalanceCents(), totalCents);
        card.setBalanceCents(card.getBalanceCents() - covered);
        return covered;
    }

    /** Le guichet refait la même chose… et oublie l'expiration. */
    public static long payAtDesk(OpenCard card, long totalCents) {
        long covered = Math.min(card.getBalanceCents(), totalCents);
        card.setBalanceCents(card.getBalanceCents() - covered);
        return covered;
    }
    // #endregion before

    // #region after
    public static final class GiftCard {
        private long balanceCents;
        private final LocalDate expiresOn;

        public GiftCard(long balanceCents, LocalDate expiresOn) {
            this.balanceCents = balanceCents;
            this.expiresOn = expiresOn;
        }

        /** On dit à la carte de payer. Elle applique ses règles et renvoie le montant couvert. */
        public long redeem(long totalCents, LocalDate today) {
            if (today.isAfter(expiresOn)) return 0;
            long covered = Math.min(balanceCents, totalCents);
            balanceCents -= covered;
            return covered;
        }

        /** Une question sans effet, pour l'affichage. Il n'y a pas de setter. */
        public long balanceCents() {
            return balanceCents;
        }
    }
    // #endregion after

    // #region ask
    /** Demander est normal ici : on affiche, on ne décide rien à la place de la carte. */
    public static String balanceLabel(GiftCard card) {
        return "Solde : %d.%02d €".formatted(card.balanceCents() / 100, card.balanceCents() % 100);
    }
    // #endregion ask
}

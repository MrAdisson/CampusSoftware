// Généré depuis la fiche ai/quality/human-in-the-loop (bloc « RefundDesk.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.human_in_the_loop;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.function.Predicate;

public final class RefundDesk {
    public record Refund(String orderId, int cents, String reason) {}

    public record Request(String id, Refund refund, Instant expiresAt) {}

    public sealed interface Decision {
        record Approve() implements Decision {}

        record Lower(int cents) implements Decision {}

        record Reject(String why) implements Decision {}
    }

    public enum Outcome { PAID, WAITING, REJECTED, EXPIRED, ALREADY_DECIDED }

    public interface Requests {
        void save(Request request); // en base : l'attente survit à un redémarrage

        Request get(String id);

        /** Garde la première décision, et qui l'a prise. Faux s'il y en avait déjà une. */
        boolean decide(String id, String reviewer, Decision decision);
    }

    public interface Payments {
        void refund(String key, Refund refund); // même clé deux fois : un seul paiement
    }

    private static final Duration TIME_TO_DECIDE = Duration.ofDays(2);

    private final Predicate<Refund> needsReview;
    private final Requests requests;
    private final Payments payments;
    private final Clock clock;

    public RefundDesk(
            Predicate<Refund> needsReview, Requests requests, Payments payments, Clock clock) {
        this.needsReview = needsReview;
        this.requests = requests;
        this.payments = payments;
        this.clock = clock;
    }

    /** Appelé quand le modèle propose un remboursement. */
    public Outcome propose(String id, Refund refund) {
        if (!needsReview.test(refund)) return pay(id, refund);
        requests.save(new Request(id, refund, clock.instant().plus(TIME_TO_DECIDE)));
        return Outcome.WAITING;
    }

    /** Appelé quand une personne a décidé, parfois le lendemain. */
    public Outcome decide(String id, String reviewer, Decision decision) {
        Request request = requests.get(id);
        Refund refund = request.refund(); // ce qui a été montré, pas une nouvelle proposition
        if (clock.instant().isAfter(request.expiresAt())) return Outcome.EXPIRED;
        if (decision instanceof Decision.Lower lower
                && (lower.cents() <= 0 || lower.cents() >= refund.cents()))
            throw new IllegalArgumentException("Le nouveau montant doit être plus petit");
        if (!requests.decide(id, reviewer, decision)) return Outcome.ALREADY_DECIDED;

        return switch (decision) {
            case Decision.Approve approve -> pay(id, refund);
            case Decision.Lower lower ->
                    pay(id, new Refund(refund.orderId(), lower.cents(), refund.reason()));
            case Decision.Reject reject -> Outcome.REJECTED;
        };
    }

    private Outcome pay(String id, Refund refund) {
        payments.refund(id, refund);
        return Outcome.PAID;
    }
}

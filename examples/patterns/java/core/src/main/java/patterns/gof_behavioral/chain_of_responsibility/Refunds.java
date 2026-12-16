package patterns.gof_behavioral.chain_of_responsibility;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Chain of Responsibility · Billetterie : qui décide d'un remboursement ?
 * Chaque maillon traite la demande, ou la transmet au suivant.
 */
public final class Refunds {
    private Refunds() {}

    /** {@code daysBeforeEvent} est négatif si l'événement est déjà passé. */
    public record RefundRequest(String orderId, long amountCents, int daysBeforeEvent) {}

    public record Decision(String by, boolean approved) {}

    // #region classic
    public abstract static class RefundHandler {
        private final RefundHandler next; // null pour le dernier maillon

        protected RefundHandler(RefundHandler next) { this.next = next; }

        /** Le premier maillon qui décide arrête la chaîne. Personne : Optional vide. */
        public final Optional<Decision> handle(RefundRequest request) {
            var decision = decide(request);
            if (decision.isPresent() || next == null) return decision;
            return next.handle(request);
        }

        protected abstract Optional<Decision> decide(RefundRequest request);
    }

    public static final class PastEvent extends RefundHandler {
        public PastEvent(RefundHandler next) { super(next); }

        protected Optional<Decision> decide(RefundRequest r) {
            // Traiter n'est pas accepter : ce maillon décide, et il refuse.
            return r.daysBeforeEvent() < 0
                    ? Optional.of(new Decision("règlement", false))
                    : Optional.empty();
        }
    }

    public static final class SmallAmount extends RefundHandler {
        public SmallAmount(RefundHandler next) { super(next); }

        protected Optional<Decision> decide(RefundRequest r) {
            return r.amountCents() <= 5_000
                    ? Optional.of(new Decision("automatique", true))
                    : Optional.empty();
        }
    }

    public static final class SupportAgent extends RefundHandler {
        public SupportAgent(RefundHandler next) { super(next); }

        protected Optional<Decision> decide(RefundRequest r) {
            return r.amountCents() <= 20_000
                    ? Optional.of(new Decision("support", true))
                    : Optional.empty();
        }
    }

    public static RefundHandler refundDesk() {
        return new PastEvent(new SmallAmount(new SupportAgent(null)));
    }
    // #endregion classic

    // #region functional
    @FunctionalInterface
    public interface Handler {
        Optional<Decision> handle(RefundRequest request);

        /** Les maillons ne se connaissent pas : c'est la liste qui fixe l'ordre. */
        static Handler firstOf(Handler... handlers) {
            var chain = List.of(handlers);
            return request -> chain.stream()
                    .map(handler -> handler.handle(request))
                    .flatMap(Optional::stream)
                    .findFirst(); // paresseux : les maillons suivants ne sont pas appelés
        }

        static Handler upTo(long limitCents, String by) {
            return r -> r.amountCents() <= limitCents
                    ? Optional.of(new Decision(by, true))
                    : Optional.empty();
        }
    }

    public static final Handler PAST_EVENT = r -> r.daysBeforeEvent() < 0
            ? Optional.of(new Decision("règlement", false))
            : Optional.empty();

    public static final Handler DECIDE = Handler.firstOf(
            PAST_EVENT, Handler.upTo(5_000, "automatique"), Handler.upTo(20_000, "support"));
    // #endregion functional

    // #region middleware
    @FunctionalInterface
    public interface Middleware {
        Optional<Decision> handle(RefundRequest request, Handler next);

        /** Le premier de la liste est le plus à l'extérieur ; {@code last} est au bout. */
        static Handler pipeline(List<Middleware> middlewares, Handler last) {
            Handler chain = last;
            for (var middleware : middlewares.reversed()) {
                var next = chain;
                chain = request -> middleware.handle(request, next);
            }
            return chain;
        }
    }

    /** Agit avant ET après, et transmet toujours. */
    public static Middleware audit(List<String> log) {
        return (request, next) -> {
            log.add("→ " + request.orderId());
            var decision = next.handle(request);
            log.add("← " + decision.map(Decision::by).orElse("personne"));
            return decision;
        };
    }

    /** Transmet, ou coupe la chaîne en n'appelant pas {@code next}. */
    public static Middleware rejectDuplicates() {
        Set<String> seen = new HashSet<>();
        return (request, next) -> seen.add(request.orderId())
                ? next.handle(request)
                : Optional.of(new Decision("doublon", false));
    }
    // #endregion middleware
}

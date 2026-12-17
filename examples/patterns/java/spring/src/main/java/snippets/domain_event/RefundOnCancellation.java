// Généré depuis la fiche patterns/ddd/domain-event (bloc « RefundOnCancellation.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.domain_event;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class RefundOnCancellation {
    private final Payments payments;

    public RefundOnCancellation(Payments payments) { this.payments = payments; }

    @TransactionalEventListener // par défaut : après la validation (AFTER_COMMIT)
    public void on(BookingCancelled event) {
        payments.refundDeposit(event.bookingId());
    }
}

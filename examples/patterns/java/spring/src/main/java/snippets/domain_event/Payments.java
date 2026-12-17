package snippets.domain_event;

import java.util.UUID;

// Type que la fiche Domain Event suppose sans le montrer (écrit à la main, pas généré).
public interface Payments {
    void refundDeposit(UUID bookingId);
}

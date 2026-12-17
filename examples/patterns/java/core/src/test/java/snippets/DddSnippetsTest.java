package snippets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDate;
import java.util.HashSet;
import org.junit.jupiter.api.Test;
import snippets.aggregate.PurchaseOrder;
import snippets.domain_service.StayQuoting;
import snippets.entity.Booking;
import snippets.value_object.StayPeriod;

/** Code des fiches DDD, généré depuis les fiches par `pnpm snippets`. */
class DddSnippetsTest {
    static StayPeriod stay(int start, int end) {
        return new StayPeriod(LocalDate.of(2026, 7, start), LocalDate.of(2026, 7, end));
    }

    @Test
    void valueObject() {
        var a = stay(14, 17);
        assertThat(a).isEqualTo(stay(14, 17));
        assertThat(a.nights()).isEqualTo(3);
        assertThat(a.extendedBy(2).nights()).isEqualTo(5);
        assertThat(a.overlaps(stay(16, 20))).isTrue();
        assertThatThrownBy(() -> stay(17, 14)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void entity() {
        var b = Booking.create(stay(14, 17));
        var reloaded = Booking.restore(b.id(), stay(20, 22), Booking.Status.CONFIRMED);
        assertThat(b).isEqualTo(reloaded).isNotEqualTo(Booking.create(stay(14, 17)));
        var set = new HashSet<Booking>();
        set.add(b);
        b.reschedule(stay(16, 19));
        assertThat(set).contains(b); // hashCode stable : il ne dépend que de l'identifiant
        b.cancel();
        assertThatThrownBy(() -> b.reschedule(stay(20, 21))).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void aggregate() {
        var po = new PurchaseOrder("PO-1", 100_000);
        po.addLine("chaise", 4, 15_000);
        assertThatThrownBy(() -> po.addLine("bureau", 1, 45_000)).isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> po.changeQuantity("chaise", 7)).isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> po.lines().add(null)).isInstanceOf(UnsupportedOperationException.class);
        assertThat(po.totalCents()).isEqualTo(60_000);
    }

    @Test
    void domainService() {
        var q = StayQuoting.quote(stay(14, 17), s -> s.nights() * 12_000, StayQuoting.LoyaltyTier.GOLD, 250, 2);
        assertThat(q.totalCents()).isEqualTo(33_900);
        assertThat(q.discountCents()).isEqualTo(3_600);
    }
}

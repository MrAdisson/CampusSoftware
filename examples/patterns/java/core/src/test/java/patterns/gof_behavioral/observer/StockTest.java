package patterns.gof_behavioral.observer;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_behavioral.observer.Stock.*;

class StockTest {
    @Test
    void chaqueAbonneReagitSansQueLeStockLeConnaisse() {
        var stock = new EventStock("rock-25", 2);
        var badge = new SoldOutBadge();
        var waitlist = new Waitlist(List.of("ana@example.com"));
        stock.subscribe(badge);
        stock.subscribe(waitlist);

        stock.sell(2);
        assertThat(badge.visible).isTrue();
        assertThat(waitlist.sent).isEmpty();

        stock.release(1);
        assertThat(badge.visible).isFalse();
        assertThat(waitlist.sent).containsExactly("ana@example.com : des places pour rock-25");
    }

    @Test
    void apresDesabonnementPlusDeNotification() {
        var stock = new EventStock("jazz-26", 5);
        List<Integer> seen = new ArrayList<>();
        Runnable unsubscribe = stock.subscribe(change -> seen.add(change.available()));
        stock.sell(1);
        unsubscribe.run();
        stock.sell(1);
        assertThat(seen).containsExactly(4);
    }
}

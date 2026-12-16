package patterns.gof_behavioral.iterator;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_behavioral.iterator.Orders.*;

class OrdersTest {
    @Test
    void parcourtToutesLesPagesCommeUneSeuleSuite() {
        List<String> all = new ArrayList<>();
        for (String order : new AllOrders(new OrdersApi(7, 3))) all.add(order);
        assertThat(all).containsExactly("o-1", "o-2", "o-3", "o-4", "o-5", "o-6", "o-7");
    }

    @Test
    void neChargeQueLesPagesNecessaires() {
        var api = new OrdersApi(1000, 50);
        assertThat(new AllOrders(api).stream().limit(3).toList()).containsExactly("o-1", "o-2", "o-3");
        assertThat(api.calls).isEqualTo(1);
    }

    @Test
    void gereUneListeVide() {
        assertThat(new AllOrders(new OrdersApi(0, 10)).stream().toList()).isEmpty();
    }
}

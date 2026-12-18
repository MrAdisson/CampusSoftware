package snippets.records;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class OrderTest {
    @Test
    void copiesTheListSoTheCallerCannotChangeTheOrder() {
        List<String> items = new ArrayList<>(List.of("bread", "milk"));
        Order order = new Order("Ada", items);
        items.add("chocolate");
        assertThat(order.items()).containsExactly("bread", "milk");
        assertThatThrownBy(() -> order.items().add("coffee")).isInstanceOf(UnsupportedOperationException.class);
    }

    record LeakyOrder(String customer, List<String> items) {}

    @Test
    void withoutTheCopyTheRecordIsOnlyShallowlyImmutable() {
        List<String> items = new ArrayList<>(List.of("bread"));
        LeakyOrder order = new LeakyOrder("Ada", items);
        items.add("chocolate");
        assertThat(order.items()).containsExactly("bread", "chocolate");
    }

    record Tags(String[] values) {}

    @Test
    void arrayComponentsAreComparedByReference() {
        assertThat(new Tags(new String[] {"bio"})).isNotEqualTo(new Tags(new String[] {"bio"}));
    }
}

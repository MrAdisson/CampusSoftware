package snippets.dependency_injection;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import org.junit.jupiter.api.Test;

class CancelSubscriptionTest {
    @Test
    void resilieEtPrevient() {
        var saved = new ArrayList<Subscription>();
        var sent = new ArrayList<String>();
        Subscriptions subscriptions = new Subscriptions() {
            public Subscription find(String id) { return new Subscription(id, "ada@example.com", false); }
            public void save(Subscription s) { saved.add(s); }
        };
        new CancelSubscription(subscriptions, (to, template) -> sent.add(to + " " + template)).run("sub_1");
        assertThat(saved.getFirst().isCancelled()).isTrue();
        assertThat(sent).containsExactly("ada@example.com subscription-cancelled");
    }
}

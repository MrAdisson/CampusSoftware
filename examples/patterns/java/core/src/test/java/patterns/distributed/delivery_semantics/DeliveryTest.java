package patterns.distributed.delivery_semantics;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static patterns.distributed.delivery_semantics.Delivery.NOTHING;
import static patterns.distributed.delivery_semantics.Delivery.atLeastOnce;
import static patterns.distributed.delivery_semantics.Delivery.atMostOnce;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import patterns.distributed.delivery_semantics.Delivery.*;

class DeliveryTest {
    private static final Runnable CRASH = () -> {
        throw new IllegalStateException("panne");
    };

    private final Broker broker = new Broker();
    private final Tickets tickets = new Tickets();

    @BeforeEach
    void unMessageEnFile() {
        broker.send("order-42");
    }

    @Test
    void sansPanneAuPlusUneFoisEmetUnBillet() {
        atMostOnce(broker, tickets::issue, NOTHING);
        atMostOnce(broker, tickets::issue, NOTHING);
        assertThat(tickets.issued).containsExactly("billet order-42");
    }

    @Test
    void sansPanneAuMoinsUneFoisEmetUnBillet() {
        atLeastOnce(broker, tickets::issue, NOTHING);
        atLeastOnce(broker, tickets::issue, NOTHING);
        assertThat(tickets.issued).containsExactly("billet order-42");
    }

    @Test
    void auPlusUneFoisLaPannePerdLeMessage() {
        assertThatThrownBy(() -> atMostOnce(broker, tickets::issue, CRASH)).hasMessage("panne");
        atMostOnce(broker, tickets::issue, NOTHING); // redémarrage
        assertThat(tickets.issued).isEmpty();
    }

    @Test
    void auMoinsUneFoisLaPanneDoubleLEffet() {
        assertThatThrownBy(() -> atLeastOnce(broker, tickets::issue, CRASH)).hasMessage("panne");
        atLeastOnce(broker, tickets::issue, NOTHING); // redémarrage
        assertThat(tickets.issued).containsExactly("billet order-42", "billet order-42");
    }

    @Test
    void auMoinsUneFoisAvecUnEffetIdempotentUnSeulBillet() {
        assertThatThrownBy(() -> atLeastOnce(broker, tickets::issueOnce, CRASH)).hasMessage("panne");
        atLeastOnce(broker, tickets::issueOnce, NOTHING); // redémarrage
        assertThat(tickets.issued).containsExactly("billet order-42");
    }

    @Test
    void seulLIdentifiantMetierReconnaitUnRenvoiDuProducteur() {
        var first = broker.receive();
        broker.send("order-42"); // le producteur n'a pas reçu la confirmation
        atLeastOnce(broker, tickets::issueOnce, NOTHING);
        assertThat(broker.receive().id()).isNotEqualTo(first.id());
        atLeastOnce(broker, tickets::issueOnce, NOTHING);
        assertThat(tickets.issued).containsExactly("billet order-42");
    }
}

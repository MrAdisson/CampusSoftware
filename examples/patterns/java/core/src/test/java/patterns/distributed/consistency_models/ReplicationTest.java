package patterns.distributed.consistency_models;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import patterns.distributed.consistency_models.Replication.*;

class ReplicationTest {
    private final Primary primary = new Primary();

    @Test
    void uneLectureSurLeReplicaEstPerimeePuisConverge() {
        var replica = new Replica(primary);
        primary.write("order-42", "en attente");
        replica.catchUp();

        primary.write("order-42", "payée");
        assertThat(replica.get("order-42")).contains("en attente");

        replica.catchUp();
        assertThat(replica.get("order-42")).contains("payée");
    }

    @Test
    void laSessionRelitSaPropreEcriture() {
        var replica = new Replica(primary);
        var buyer = new Session(primary);
        buyer.write("order-42", "payée");

        assertThat(replica.get("order-42")).isEmpty();
        assertThat(buyer.read("order-42", replica)).contains("payée");
    }

    @Test
    void laGarantieVautPourLaSessionPasPourLesAutres() {
        var replica = new Replica(primary);
        var buyer = new Session(primary);
        var support = new Session(primary);
        buyer.write("order-42", "payée");

        assertThat(support.read("order-42", replica)).isEmpty();
    }

    @Test
    void uneSessionNeReculePasEnChangeantDeReplica() {
        var fresh = new Replica(primary);
        var late = new Replica(primary);
        primary.write("order-42", "payée");
        fresh.catchUp();

        var support = new Session(primary);
        assertThat(support.read("order-42", fresh)).contains("payée");
        assertThat(late.get("order-42")).isEmpty();
        assertThat(support.read("order-42", late)).contains("payée");
    }
}

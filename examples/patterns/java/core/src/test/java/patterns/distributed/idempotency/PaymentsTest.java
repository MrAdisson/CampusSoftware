package patterns.distributed.idempotency;

import static java.util.concurrent.TimeUnit.SECONDS;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import patterns.distributed.idempotency.Payments.*;

class PaymentsTest {
    private static final PaymentRequest REQUEST = new PaymentRequest("order-42", 9000);
    private static final Outcome PAID = new Outcome.Paid(new Payment("pay-1", 9000));

    /** Il débite une fois par clé, et peut perdre sa réponse ou attendre. */
    private static final class FakeGateway implements Gateway {
        final AtomicInteger calls = new AtomicInteger();
        final Map<String, Payment> debits = new ConcurrentHashMap<>();
        final CountDownLatch entered = new CountDownLatch(1);
        CountDownLatch gate = new CountDownLatch(0);
        boolean loseNextResponse = false;

        public Payment charge(String key, PaymentRequest request) {
            calls.incrementAndGet();
            entered.countDown();
            await(gate);
            var payment = debits.get(key);
            if (payment == null) {
                payment = new Payment("pay-" + (debits.size() + 1), request.amountCents());
                debits.put(key, payment);
            }
            if (loseNextResponse) {
                loseNextResponse = false;
                throw new IllegalStateException("délai dépassé");
            }
            return payment;
        }
    }

    /** Le délai est un garde-fou : il ne sert que si le test est cassé. */
    private static void await(CountDownLatch latch) {
        try {
            if (!latch.await(10, SECONDS)) throw new AssertionError("bloqué");
        } catch (InterruptedException e) {
            throw new AssertionError(e);
        }
    }

    private final FakeGateway gateway = new FakeGateway();
    private final PaymentApi api = new PaymentApi(new KeyStore(), gateway);

    @Test
    void rejoueLaReponseSansRappelerLePrestataire() {
        assertThat(api.charge("key-1", REQUEST)).isEqualTo(PAID);
        assertThat(api.charge("key-1", REQUEST)).isEqualTo(PAID);
        assertThat(gateway.calls).hasValue(1);
    }

    @Test
    void deuxClesDifferentesFontDeuxPaiements() {
        api.charge("key-1", REQUEST);
        api.charge("key-2", REQUEST);
        assertThat(gateway.debits).hasSize(2);
    }

    @Test
    void refuseLaMemeCleAvecUnAutreContenu() {
        api.charge("key-1", REQUEST);
        assertThat(api.charge("key-1", new PaymentRequest("order-42", 100))).isEqualTo(new Outcome.Mismatch());
        assertThat(gateway.calls).hasValue(1);
    }

    @Test
    void refuseLaSecondeRequeteTantQueLaPremiereTourne() throws Exception {
        gateway.gate = new CountDownLatch(1);
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            Future<Outcome> first = pool.submit(() -> api.charge("key-1", REQUEST));
            try {
                await(gateway.entered);
                assertThat(api.charge("key-1", REQUEST)).isEqualTo(new Outcome.InProgress());
            } finally {
                gateway.gate.countDown();
            }
            assertThat(first.get()).isEqualTo(PAID);
        }
        assertThat(api.charge("key-1", REQUEST)).isEqualTo(PAID);
        assertThat(gateway.calls).hasValue(1);
    }

    @Test
    void huitRequetesSimultaneesUnSeulDebit() throws Exception {
        List<Outcome> outcomes = new ArrayList<>();
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<Outcome>> futures = new ArrayList<>();
            for (int i = 0; i < 8; i++) futures.add(pool.submit(() -> api.charge("key-1", REQUEST)));
            for (var future : futures) outcomes.add(future.get());
        }
        assertThat(outcomes).contains(PAID).allMatch(o -> o.equals(PAID) || o instanceof Outcome.InProgress);
        assertThat(gateway.calls).hasValue(1);
    }

    @Test
    void reprendApresUneReponsePerdueSansSecondDebit() {
        gateway.loseNextResponse = true;
        assertThatThrownBy(() -> api.charge("key-1", REQUEST)).hasMessage("délai dépassé");

        assertThat(api.charge("key-1", REQUEST)).isEqualTo(PAID);
        assertThat(gateway.calls).hasValue(2);
        assertThat(gateway.debits).hasSize(1);
    }
}

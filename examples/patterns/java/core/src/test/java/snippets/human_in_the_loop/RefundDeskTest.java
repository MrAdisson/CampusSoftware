package snippets.human_in_the_loop;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;
import snippets.human_in_the_loop.RefundDesk.Decision;
import snippets.human_in_the_loop.RefundDesk.Outcome;
import snippets.human_in_the_loop.RefundDesk.Refund;
import snippets.human_in_the_loop.RefundDesk.Request;

class RefundDeskTest {
    private static final Refund SCREW = new Refund("4811", 400, "missing screw");
    private static final Refund SOFA = new Refund("4812", 64_000, "scratched sofa");

    private final MemoryRequests requests = new MemoryRequests();
    private final Map<String, Refund> paid = new LinkedHashMap<>();
    private final MovingClock clock = new MovingClock();
    private final RefundDesk desk = newDesk();

    private RefundDesk newDesk() {
        return new RefundDesk(refund -> refund.cents() > 5_000, requests, paid::put, clock);
    }

    @Test
    void aSmallRefundIsPaidWithoutAskingAnyone() {
        assertEquals(Outcome.PAID, desk.propose("r1", SCREW));
        assertEquals(Map.of("r1", SCREW), paid);
    }

    @Test
    void aLargeRefundWaitsEvenIfTheServerRestarts() {
        assertEquals(Outcome.WAITING, desk.propose("r2", SOFA));
        assertEquals(Map.of(), paid);

        assertEquals(Outcome.PAID, newDesk().decide("r2", "lea", new Decision.Approve()));
        assertEquals(Map.of("r2", SOFA), paid);
    }

    @Test
    void aReviewerCanLowerTheAmountButNotRaiseIt() {
        desk.propose("r2", SOFA);
        for (int cents : new int[] {0, -1, 64_000, 90_000})
            assertThrows(
                    IllegalArgumentException.class,
                    () -> desk.decide("r2", "lea", new Decision.Lower(cents)));
        assertEquals(Outcome.PAID, desk.decide("r2", "lea", new Decision.Lower(10_000)));
        assertEquals(10_000, paid.get("r2").cents());
    }

    @Test
    void onlyTheFirstDecisionCounts() {
        desk.propose("r2", SOFA);
        Decision refusal = new Decision.Reject("the photo shows another sofa");
        assertEquals(Outcome.REJECTED, desk.decide("r2", "lea", refusal));
        assertEquals(Outcome.ALREADY_DECIDED, desk.decide("r2", "sam", new Decision.Approve()));
        assertEquals(Map.of(), paid);
        assertEquals(refusal, requests.decisions.get("r2"));
    }

    @Test
    void aLateApprovalPaysNothing() {
        desk.propose("r2", SOFA);
        clock.now = clock.now.plus(Duration.ofDays(2));
        assertEquals(Outcome.PAID, desk.decide("r2", "lea", new Decision.Approve()));

        desk.propose("r3", SOFA);
        clock.now = clock.now.plus(Duration.ofDays(2)).plusSeconds(1);
        assertEquals(Outcome.EXPIRED, desk.decide("r3", "lea", new Decision.Approve()));
        assertEquals(1, paid.size());
    }

    private static final class MemoryRequests implements RefundDesk.Requests {
        private final Map<String, Request> requests = new HashMap<>();
        private final Map<String, Decision> decisions = new HashMap<>();

        @Override
        public void save(Request request) {
            requests.put(request.id(), request);
        }

        @Override
        public Request get(String id) {
            return requests.get(id);
        }

        @Override
        public boolean decide(String id, String reviewer, Decision decision) {
            return decisions.putIfAbsent(id, decision) == null;
        }
    }

    private static final class MovingClock extends Clock {
        private Instant now = Instant.parse("2026-12-21T09:00:00Z");

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }
    }
}

package snippets.orchestrator_workers;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTimeout;

import java.time.Duration;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import snippets.orchestrator_workers.TripPlanner.Finding;
import snippets.orchestrator_workers.TripPlanner.Orchestrator;
import snippets.orchestrator_workers.TripPlanner.Task;
import snippets.orchestrator_workers.TripPlanner.Worker;

class TripPlannerTest {
    /** Plays the plans it was given, one per round, and writes what it knows. */
    private static final class Scripted implements Orchestrator {
        final Deque<List<Task>> plans = new ArrayDeque<>();
        final List<Integer> known = new ArrayList<>();

        @SafeVarargs
        Scripted(List<Task>... rounds) {
            plans.addAll(List.of(rounds));
        }

        @Override
        public List<Task> plan(String request, List<Finding> soFar) {
            known.add(soFar.size());
            return plans.isEmpty() ? List.of() : plans.pop();
        }

        @Override
        public String write(String request, List<Finding> findings) {
            return String.join(", ", findings.stream()
                    .map(f -> f.task().goal() + "=" + f.text().orElse("missing"))
                    .toList());
        }
    }

    private static List<Task> tasks(String... goals) {
        return List.of(goals).stream().map(goal -> new Task(goal, "", "")).toList();
    }

    private static TripPlanner planner(Orchestrator orchestrator, Worker worker) {
        return new TripPlanner(orchestrator, worker, 2, 3, Duration.ofMillis(300));
    }

    @Test
    void theSecondPlanSeesTheFirstResults() throws Exception {
        var orchestrator = new Scripted(tasks("hotels", "trains"), tasks("doctor"));
        String trip = planner(orchestrator, task -> "ok").prepare("Portugal");

        assertEquals("hotels=ok, trains=ok, doctor=ok", trip);
        assertEquals(List.of(0, 2), orchestrator.known);
    }

    @Test
    void itStopsWhenTheOrchestratorKnowsEnough() throws Exception {
        var orchestrator = new Scripted(tasks("bus"));
        assertEquals("bus=ok", planner(orchestrator, task -> "ok").prepare("Dolomites"));
        assertEquals(List.of(0, 1), orchestrator.known);
    }

    @Test
    void aFailedOrSlowWorkerIsReportedAsMissing() {
        Worker worker = task -> switch (task.goal()) {
            case "broken" -> throw new IllegalStateException("site down");
            case "slow" -> {
                Thread.sleep(60_000);
                yield "too late";
            }
            default -> "ok";
        };
        assertTimeout(Duration.ofSeconds(5), () -> assertEquals(
                "hotels=ok, broken=missing, slow=missing",
                planner(new Scripted(tasks("hotels", "broken", "slow")), worker).prepare("x")));
    }

    @Test
    void theTaskBudgetIsKeptAndTheDroppedTasksAreSaid() throws Exception {
        var orchestrator = new Scripted(tasks("a", "b"), tasks("c", "d"), tasks("e"));
        assertEquals(
                "a=ok, b=ok, c=ok, d=missing", planner(orchestrator, task -> "ok").prepare("x"));
    }

    @Test
    void workersOfOneRoundRunAtTheSameTime() throws Exception {
        var bothStarted = new CountDownLatch(2);
        Worker worker = task -> {
            bothStarted.countDown();
            return bothStarted.await(5, TimeUnit.SECONDS) ? "together" : "alone";
        };
        assertEquals(
                "a=together, b=together",
                planner(new Scripted(tasks("a", "b")), worker).prepare("x"));
    }
}

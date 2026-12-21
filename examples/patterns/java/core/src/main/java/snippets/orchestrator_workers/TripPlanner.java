// Généré depuis la fiche ai/agents/orchestrator-workers (bloc « TripPlanner.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.orchestrator_workers;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

public final class TripPlanner {
    /** Un worker ne voit rien d'autre : tout ce qu'il doit savoir est écrit ici. */
    public record Task(String goal, String expected, String outOfScope) {}

    /** Vide : le worker a échoué, a été trop lent, ou n'a pas été lancé. */
    public record Finding(Task task, Optional<String> text) {}

    public interface Orchestrator {
        /** Rend une liste vide quand il en sait assez. */
        List<Task> plan(String request, List<Finding> soFar);

        String write(String request, List<Finding> findings);
    }

    public interface Worker {
        String run(Task task) throws Exception;
    }

    private final Orchestrator orchestrator;
    private final Worker worker;
    private final int maxRounds;
    private final int maxTasks;
    private final Duration timeLimit; // pour un tour entier

    public TripPlanner(
            Orchestrator orchestrator, Worker worker,
            int maxRounds, int maxTasks, Duration timeLimit) {
        this.orchestrator = orchestrator;
        this.worker = worker;
        this.maxRounds = maxRounds;
        this.maxTasks = maxTasks;
        this.timeLimit = timeLimit;
    }

    public String prepare(String request) throws InterruptedException {
        List<Finding> findings = new ArrayList<>();
        int left = maxTasks;

        for (int round = 0; round < maxRounds && left > 0; round++) {
            List<Task> tasks = orchestrator.plan(request, List.copyOf(findings));
            if (tasks.isEmpty()) break;

            int allowed = Math.min(left, tasks.size());
            left -= allowed;
            findings.addAll(runAll(tasks.subList(0, allowed)));
            for (Task dropped : tasks.subList(allowed, tasks.size()))
                findings.add(new Finding(dropped, Optional.empty())); // à dire, pas à cacher
        }
        return orchestrator.write(request, List.copyOf(findings));
    }

    private List<Finding> runAll(List<Task> tasks) throws InterruptedException {
        List<Callable<String>> calls = new ArrayList<>();
        for (Task task : tasks) calls.add(() -> worker.run(task));

        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            // Les appels encore en cours à la fin du délai sont annulés
            var answers = executor.invokeAll(calls, timeLimit.toMillis(), TimeUnit.MILLISECONDS);
            List<Finding> findings = new ArrayList<>();
            for (int i = 0; i < tasks.size(); i++) {
                Future<String> answer = answers.get(i);
                boolean ok = answer.state() == Future.State.SUCCESS;
                findings.add(new Finding(
                        tasks.get(i), ok ? Optional.of(answer.resultNow()) : Optional.empty()));
            }
            return findings;
        }
    }
}

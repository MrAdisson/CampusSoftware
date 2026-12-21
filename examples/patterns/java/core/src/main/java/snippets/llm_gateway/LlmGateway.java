// Généré depuis la fiche ai/architecture/llm-gateway (bloc « LlmGateway.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.llm_gateway;

import java.util.List;
import java.util.Map;
import java.util.Set;

public final class LlmGateway {
    public record App(String name, Set<String> tasks, long monthlyTokens) {}

    public record Reply(String text, long tokens) {}

    public interface Model {
        String name();

        Reply ask(String prompt) throws Unavailable;
    }

    public interface UsageLog {
        long tokensThisMonth(String app);

        void answered(String app, String task, String model, long tokens);

        void failed(String app, String task, String model, String reason);
    }

    /** Panne, délai dépassé, limite de débit : un autre modèle peut répondre. */
    public static final class Unavailable extends Exception {
        public Unavailable(String reason) {
            super(reason);
        }
    }

    /** Refus de la passerelle : réessayer ne changera rien. */
    public static final class Refused extends RuntimeException {
        public Refused(String reason) {
            super(reason);
        }
    }

    private final Map<String, App> appsByKey; // une clé par application, jamais celle du fournisseur
    private final Map<String, List<Model>> modelsByTask; // « rédaction » → [modèle A, modèle B]
    private final UsageLog usage;

    public LlmGateway(
            Map<String, App> appsByKey, Map<String, List<Model>> modelsByTask, UsageLog usage) {
        this.appsByKey = Map.copyOf(appsByKey);
        this.modelsByTask = Map.copyOf(modelsByTask);
        this.usage = usage;
    }

    public Reply ask(String appKey, String task, String prompt) throws Unavailable {
        App app = appsByKey.get(appKey);
        if (app == null) throw new Refused("Clé inconnue");
        if (!app.tasks().contains(task)) throw new Refused(app.name() + " : tâche non autorisée");
        if (usage.tokensThisMonth(app.name()) >= app.monthlyTokens())
            throw new Refused(app.name() + " : budget du mois épuisé");

        for (Model model : modelsByTask.getOrDefault(task, List.of())) {
            try {
                Reply reply = model.ask(prompt);
                usage.answered(app.name(), task, model.name(), reply.tokens());
                return reply;
            } catch (Unavailable e) {
                usage.failed(app.name(), task, model.name(), e.getMessage());
            }
        }
        throw new Unavailable("Aucun modèle ne répond pour : " + task);
    }
}

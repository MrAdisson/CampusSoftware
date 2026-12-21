package snippets.llm_gateway;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;
import snippets.llm_gateway.LlmGateway.App;
import snippets.llm_gateway.LlmGateway.Model;
import snippets.llm_gateway.LlmGateway.Refused;
import snippets.llm_gateway.LlmGateway.Reply;
import snippets.llm_gateway.LlmGateway.Unavailable;
import snippets.llm_gateway.LlmGateway.UsageLog;

class LlmGatewayTest {
    private final FakeModel main = new FakeModel("model-a");
    private final FakeModel backup = new FakeModel("model-b");
    private final MemoryLog log = new MemoryLog();
    private final LlmGateway gateway =
            new LlmGateway(
                    Map.of(
                            "key-products", new App("products", Set.of("writing"), 250),
                            "key-emails", new App("emails", Set.of("sorting"), 1000)),
                    Map.of("writing", List.of(main, backup)),
                    log);

    @Test
    void theFirstModelAnswersAndTheSpendGoesToTheCallingApp() throws Unavailable {
        assertEquals("model-a: rosier", gateway.ask("key-products", "writing", "rosier").text());
        assertEquals(100, log.tokensThisMonth("products"));
        assertEquals(0, log.tokensThisMonth("emails"));
        assertEquals(0, backup.calls);
    }

    @Test
    void anOutageMovesToTheNextModelAndIsVisibleInTheLog() throws Unavailable {
        main.problem = new Unavailable("429");
        assertEquals("model-b: rosier", gateway.ask("key-products", "writing", "rosier").text());
        assertEquals(List.of("failed model-a 429", "answered model-b"), log.lines);
    }

    @Test
    void whenNoModelAnswersTheCallerIsTold() {
        main.problem = new Unavailable("timeout");
        backup.problem = new Unavailable("timeout");
        assertThrows(Unavailable.class, () -> gateway.ask("key-products", "writing", "rosier"));
        assertEquals(0, log.tokensThisMonth("products"));
        // Tâche autorisée, mais aucun modèle n'est prévu pour elle
        assertThrows(Unavailable.class, () -> gateway.ask("key-emails", "sorting", "bonjour"));
    }

    @Test
    void aBadRequestIsNotSentToEveryProvider() {
        main.bug = new IllegalArgumentException("prompt too long");
        assertThrows(
                IllegalArgumentException.class,
                () -> gateway.ask("key-products", "writing", "rosier"));
        assertEquals(0, backup.calls);
    }

    @Test
    void anUnknownKeyOrAForbiddenTaskNeverReachesAModel() {
        assertThrows(Refused.class, () -> gateway.ask("stolen", "writing", "rosier"));
        assertThrows(Refused.class, () -> gateway.ask("key-emails", "writing", "rosier"));
        assertEquals(0, main.calls);
    }

    @Test
    void anAppThatHasSpentItsBudgetIsStoppedAlone() throws Unavailable {
        for (int i = 0; i < 3; i++) gateway.ask("key-products", "writing", "rosier");
        Refused refused =
                assertThrows(
                        Refused.class, () -> gateway.ask("key-products", "writing", "rosier"));
        assertTrue(refused.getMessage().contains("budget"));
        assertEquals(3, main.calls);
    }

    private static final class FakeModel implements Model {
        private final String name;
        private Unavailable problem;
        private RuntimeException bug;
        private int calls;

        FakeModel(String name) {
            this.name = name;
        }

        @Override
        public String name() {
            return name;
        }

        @Override
        public Reply ask(String prompt) throws Unavailable {
            calls++;
            if (bug != null) throw bug;
            if (problem != null) throw problem;
            return new Reply(name + ": " + prompt, 100);
        }
    }

    private static final class MemoryLog implements UsageLog {
        private final Map<String, Long> tokens = new HashMap<>();
        private final List<String> lines = new ArrayList<>();

        @Override
        public long tokensThisMonth(String app) {
            return tokens.getOrDefault(app, 0L);
        }

        @Override
        public void answered(String app, String task, String model, long used) {
            tokens.merge(app, used, Long::sum);
            lines.add("answered " + model);
        }

        @Override
        public void failed(String app, String task, String model, String reason) {
            lines.add("failed " + model + " " + reason);
        }
    }
}

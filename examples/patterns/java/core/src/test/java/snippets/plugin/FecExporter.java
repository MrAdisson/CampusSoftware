package snippets.plugin;

import java.util.List;

/** Un plugin de test, déclaré dans META-INF/services : le cœur ne le connaît pas. */
public class FecExporter implements AccountingExporter {
    @Override
    public String format() {
        return "fec";
    }

    @Override
    public String export(List<Entry> entries) {
        return entries.stream().map(e -> e.account() + "|" + e.amountCents()).reduce((a, b) -> a + "\n" + b).orElse("");
    }
}

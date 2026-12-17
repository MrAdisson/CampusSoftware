// Généré depuis la fiche patterns/modern/plugin (bloc « Exporters.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.plugin;

import java.util.List;
import java.util.ServiceLoader;

public final class Exporters {
    private Exporters() {}

    public static AccountingExporter byFormat(String format) {
        List<AccountingExporter> found =
                ServiceLoader.load(AccountingExporter.class).stream()
                        .map(ServiceLoader.Provider::get)
                        .toList();
        return found.stream()
                .filter(e -> e.format().equals(format))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "format inconnu : " + format + " (installés : "
                                + found.stream().map(AccountingExporter::format).sorted().toList() + ")"));
    }
}

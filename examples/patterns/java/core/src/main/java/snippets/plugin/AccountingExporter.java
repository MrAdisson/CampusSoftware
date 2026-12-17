// Généré depuis la fiche patterns/modern/plugin (bloc « AccountingExporter.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.plugin;

import java.util.List;

/** Le contrat publié par le cœur. Une implémentation a un constructeur public sans argument. */
public interface AccountingExporter {
    String format();

    String export(List<Entry> entries);

    record Entry(String account, long amountCents) {}
}

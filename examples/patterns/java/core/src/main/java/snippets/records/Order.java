// Généré depuis la fiche patterns/idioms-java/records (bloc « Order.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.records;

import java.util.List;

public record Order(String customer, List<String> items) {

    public Order {
        items = List.copyOf(items); // sinon l'appelant garde la main sur la liste
    }
}

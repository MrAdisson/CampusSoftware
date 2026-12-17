// Généré depuis la fiche patterns/ddd/aggregate (bloc « PurchaseOrder.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.aggregate;

import java.util.ArrayList;
import java.util.List;

public final class PurchaseOrder {
    public record OrderLine(String productId, int quantity, long unitPriceCents) {
        long totalCents() { return quantity * unitPriceCents; }
    }

    private final String id;
    private final long limitCents;
    private List<OrderLine> lines = List.of();

    public PurchaseOrder(String id, long limitCents) {
        this.id = id;
        this.limitCents = limitCents;
    }

    public List<OrderLine> lines() { return lines; } // List.of : non modifiable
    public long totalCents() { return totalOf(lines); }

    public void addLine(String productId, int quantity, long unitPriceCents) {
        var next = new ArrayList<>(lines);
        next.add(new OrderLine(productId, quantity, unitPriceCents));
        apply(next);
    }

    public void changeQuantity(String productId, int quantity) {
        apply(lines.stream()
            .map(l -> l.productId().equals(productId)
                ? new OrderLine(productId, quantity, l.unitPriceCents()) : l)
            .toList());
    }

    private void apply(List<OrderLine> next) {
        if (next.stream().anyMatch(l -> l.quantity() <= 0)) {
            throw new IllegalArgumentException("quantité invalide");
        }
        if (totalOf(next) > limitCents) {
            throw new IllegalStateException("plafond dépassé : " + totalOf(next) + " > " + limitCents);
        }
        this.lines = List.copyOf(next);
    }

    private static long totalOf(List<OrderLine> lines) {
        return lines.stream().mapToLong(OrderLine::totalCents).sum();
    }
}

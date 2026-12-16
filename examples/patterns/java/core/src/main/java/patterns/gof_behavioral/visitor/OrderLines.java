package patterns.gof_behavioral.visitor;

import java.util.List;

/**
 * Visitor · Billetterie : une commande contient des lignes de plusieurs types (billet, produit,
 * don, frais). On ajoute des opérations (taxe, reçu) sans modifier ces types.
 * Les taux de taxe sont FICTIFS : ils ne correspondent à aucune règle fiscale.
 */
public final class OrderLines {
    private OrderLines() {}

    static final int TICKET_PERCENT = 4;
    static final int MERCH_PERCENT = 8;
    static final int FEE_PERCENT = 12;

    /** Montants en centimes, arrondis au centime inférieur. */
    static long taxOf(long amount, int percent) {
        return amount * percent / 100;
    }

    // #region elements
    /** Une méthode par type de ligne. R : ce que l'opération renvoie. */
    public interface LineVisitor<R> {
        R visit(Ticket line);

        R visit(Merch line);

        R visit(Donation line);

        R visit(Fee line);
    }

    public interface OrderLine {
        <R> R accept(LineVisitor<R> visitor);
    }

    public record Ticket(String event, long amount) implements OrderLine {
        // Ici, `this` est un Ticket : le compilateur choisit visit(Ticket).
        public <R> R accept(LineVisitor<R> visitor) { return visitor.visit(this); }
    }

    public record Merch(String product, long amount) implements OrderLine {
        public <R> R accept(LineVisitor<R> visitor) { return visitor.visit(this); }
    }

    public record Donation(long amount) implements OrderLine {
        public <R> R accept(LineVisitor<R> visitor) { return visitor.visit(this); }
    }

    public record Fee(long amount) implements OrderLine {
        public <R> R accept(LineVisitor<R> visitor) { return visitor.visit(this); }
    }
    // #endregion elements

    // #region visitors
    /** Une opération = un visiteur. Les classes de lignes ne changent pas. */
    public static final class TaxVisitor implements LineVisitor<Long> {
        public Long visit(Ticket line) { return taxOf(line.amount(), TICKET_PERCENT); }

        public Long visit(Merch line) { return taxOf(line.amount(), MERCH_PERCENT); }

        // Un don n'est pas taxé (règle fictive).
        public Long visit(Donation line) { return 0L; }

        public Long visit(Fee line) { return taxOf(line.amount(), FEE_PERCENT); }
    }

    public static final class ReceiptVisitor implements LineVisitor<String> {
        public String visit(Ticket line) { return "Billet " + line.event(); }

        public String visit(Merch line) { return "Boutique : " + line.product(); }

        public String visit(Donation line) { return "Don, merci !"; }

        public String visit(Fee line) { return "Frais de service"; }
    }

    /** Le parcours ne connaît ni les types de lignes, ni l'opération. */
    public static <R> List<R> visitAll(List<OrderLine> lines, LineVisitor<R> visitor) {
        return lines.stream().map(line -> line.accept(visitor)).toList();
    }
    // #endregion visitors

    // #region overload
    /** Sans accept : la surcharge est choisie à la compilation, sur le type déclaré. */
    public static final class Labels {
        public static String of(OrderLine line) { return "ligne"; }

        public static String of(Ticket line) { return "billet"; }
    }

    public static String labelWithoutAccept() {
        OrderLine line = new Ticket("rock-25", 8000);
        return Labels.of(line); // "ligne", alors que l'objet est un Ticket
    }
    // #endregion overload
}

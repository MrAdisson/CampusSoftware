package patterns.gof_behavioral.interpreter;

import java.util.List;

/**
 * Interpreter · Billetterie : les règles de promotion sont des phrases d'un petit langage,
 * par exemple : quantité >= 10 et catégorie = "or". Chaque phrase est un arbre d'expressions,
 * et « interpréter » l'arbre sur une commande répond vrai ou faux.
 */
public final class PromoRules {
    private PromoRules() {}

    /** Le contexte : ce que les règles ont le droit de lire. Montants en centimes. */
    public record Order(int quantity, long totalCents, String category) {}

    // #region expressions
    /** L'expression abstraite : chaque nœud de l'arbre sait s'évaluer. */
    public sealed interface Rule {
        boolean interpret(Order order);
    }

    // Expressions terminales : elles lisent la commande.
    public record AtLeast(Field field, long min) implements Rule {
        public boolean interpret(Order order) { return field.read(order) >= min; }
    }

    public record CategoryIs(String category) implements Rule {
        public boolean interpret(Order order) { return category.equals(order.category()); }
    }

    // Expressions composées : elles contiennent d'autres règles.
    public record And(Rule left, Rule right) implements Rule {
        public boolean interpret(Order order) { return left.interpret(order) && right.interpret(order); }
    }

    public record Or(Rule left, Rule right) implements Rule {
        public boolean interpret(Order order) { return left.interpret(order) || right.interpret(order); }
    }

    public record Not(Rule rule) implements Rule {
        public boolean interpret(Order order) { return !rule.interpret(order); }
    }

    /** Liste fermée : un champ absent d'ici n'est pas lisible par une règle. */
    public enum Field {
        QUANTITY, TOTAL_CENTS;

        long read(Order order) {
            return switch (this) {
                case QUANTITY -> order.quantity();
                case TOTAL_CENTS -> order.totalCents();
            };
        }
    }
    // #endregion expressions

    // #region client
    public record Promo(int percent, Rule rule) {}

    /** quantité >= 10 et catégorie = "or" */
    public static final Rule GOLD_GROUP = new And(new AtLeast(Field.QUANTITY, 10), new CategoryIs("or"));

    /** La meilleure remise applicable. Ajouter une promotion n'ajoute pas de code. */
    public static int bestPercent(List<Promo> promos, Order order) {
        return promos.stream()
                .filter(promo -> promo.rule().interpret(order))
                .mapToInt(Promo::percent)
                .max()
                .orElse(0);
    }
    // #endregion client
}

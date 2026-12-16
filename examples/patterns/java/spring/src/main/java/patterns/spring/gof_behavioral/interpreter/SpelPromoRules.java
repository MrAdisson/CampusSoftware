package patterns.spring.gof_behavioral.interpreter;

import org.springframework.expression.ExpressionParser;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.SimpleEvaluationContext;

/**
 * Interpreter dans Spring : SpEL fournit le langage, l'analyse et l'arbre.
 * Il reste à écrire la règle et à choisir ce qu'elle peut lire.
 */
public class SpelPromoRules {

    // #region spring
    /** Ce que la règle peut lire : un type dédié et immuable, pas une entité JPA. */
    public record PromoContext(int quantity, long totalCents, String category) {}

    private final ExpressionParser parser = new SpelExpressionParser();

    /** rule : "quantity >= 10 and category == 'or'", écrite par un développeur ou un admin. */
    public boolean matches(String rule, PromoContext order) {
        // Contexte restreint : pas d'accès aux classes Java, aux constructeurs ni aux beans.
        var context = SimpleEvaluationContext.forReadOnlyDataBinding().build();
        var result = parser.parseExpression(rule).getValue(context, order, Boolean.class);
        return Boolean.TRUE.equals(result);
    }
    // #endregion spring
}

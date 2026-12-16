package patterns.spring.gof_behavioral.interpreter;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.expression.EvaluationException;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.StandardEvaluationContext;
import patterns.spring.gof_behavioral.interpreter.SpelPromoRules.PromoContext;

class SpelPromoRulesTest {
    private static final String GOLD_GROUP = "quantity >= 10 and category == 'or'";
    private static final String HOSTILE = "T(java.lang.Runtime).getRuntime() != null";

    private final SpelPromoRules rules = new SpelPromoRules();
    private final PromoContext goldOrder = new PromoContext(12, 96000, "or");

    @Test
    void evalueLaRegleSurUneCommande() {
        assertThat(rules.matches(GOLD_GROUP, goldOrder)).isTrue();
        assertThat(rules.matches(GOLD_GROUP, new PromoContext(12, 60000, "argent"))).isFalse();
    }

    @Test
    void leContexteRestreintRefuseLAccesAuxClassesJava() {
        assertThatThrownBy(() -> rules.matches(HOSTILE, goldOrder)).isInstanceOf(EvaluationException.class);
    }

    @Test
    void leContexteStandardDonneAccesAuxClassesJava() {
        var expression = new SpelExpressionParser().parseExpression(HOSTILE);
        assertThat(expression.getValue(new StandardEvaluationContext(goldOrder), Boolean.class)).isTrue();
    }
}

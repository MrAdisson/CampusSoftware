package patterns.gof_behavioral.interpreter;

import static org.assertj.core.api.Assertions.assertThat;
import static patterns.gof_behavioral.interpreter.PromoRules.GOLD_GROUP;

import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_behavioral.interpreter.PromoRules.*;

class PromoRulesTest {
    private final Order goldOrder = new Order(12, 96000, "or");
    private final Order silverOrder = new Order(12, 60000, "argent");
    private final Order bigOrder = new Order(4, 120000, "argent");

    @Test
    void evalueLArbreSurUneCommande() {
        assertThat(GOLD_GROUP.interpret(goldOrder)).isTrue();
        assertThat(GOLD_GROUP.interpret(silverOrder)).isFalse();
        assertThat(GOLD_GROUP.interpret(new Order(4, 96000, "or"))).isFalse();
    }

    @Test
    void uneRegleComposeeSUtiliseCommeUneRegleSimple() {
        Rule goldOrBig = new Or(GOLD_GROUP, new AtLeast(Field.TOTAL_CENTS, 100000));
        assertThat(goldOrBig.interpret(goldOrder)).isTrue();
        assertThat(goldOrBig.interpret(bigOrder)).isTrue();
        assertThat(goldOrBig.interpret(silverOrder)).isFalse();
        assertThat(new Not(goldOrBig).interpret(silverOrder)).isTrue();
    }

    @Test
    void choisitLaMeilleurePromotionApplicable() {
        var promos = List.of(new Promo(15, GOLD_GROUP), new Promo(10, new AtLeast(Field.QUANTITY, 10)));
        assertThat(PromoRules.bestPercent(promos, goldOrder)).isEqualTo(15);
        assertThat(PromoRules.bestPercent(promos, silverOrder)).isEqualTo(10);
        assertThat(PromoRules.bestPercent(promos, bigOrder)).isZero();
    }
}

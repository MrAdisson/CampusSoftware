package patterns.gof_behavioral.visitor;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_behavioral.visitor.OrderLines.*;

class OrderLinesTest {
    private final List<OrderLine> order = List.of(
            new Ticket("rock-25", 8000), new Merch("T-shirt", 2500), new Donation(500), new Fee(150));

    @Test
    void chaqueLigneEstTraiteeSelonSonType() {
        assertThat(OrderLines.visitAll(order, new TaxVisitor())).containsExactly(320L, 200L, 0L, 18L);
    }

    @Test
    void uneAutreOperationPasseParLeMemeAccept() {
        assertThat(OrderLines.visitAll(order, new ReceiptVisitor()))
                .containsExactly("Billet rock-25", "Boutique : T-shirt", "Don, merci !", "Frais de service");
    }

    @Test
    void laSurchargeSeuleNeSuffitPas() {
        assertThat(OrderLines.labelWithoutAccept()).isEqualTo("ligne");
        assertThat(Labels.of(new Ticket("rock-25", 8000))).isEqualTo("billet");
    }

    @Test
    void laFormeModerneDonneLeMemeResultat() {
        List<SealedOrderLines.Line> lines = List.of(
                new SealedOrderLines.Ticket("rock-25", 8000),
                new SealedOrderLines.Merch("T-shirt", 2500),
                new SealedOrderLines.Donation(500),
                new SealedOrderLines.Fee(150));
        assertThat(lines.stream().map(SealedOrderLines::tax)).containsExactly(320L, 200L, 0L, 18L);
        assertThat(lines.stream().mapToLong(SealedOrderLines::tax).sum()).isEqualTo(538);
        assertThat(lines.stream().map(SealedOrderLines::account))
                .containsExactly("billetterie", "boutique", "dons", "services");
    }
}

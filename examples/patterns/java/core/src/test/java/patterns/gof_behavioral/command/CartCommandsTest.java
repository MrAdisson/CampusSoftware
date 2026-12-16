package patterns.gof_behavioral.command;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import patterns.gof_behavioral.command.CartCommands.*;

class CartCommandsTest {
    @Test
    void executePuisAnnuleDansLOrdreInverse() {
        var cart = new Cart();
        var history = new History();
        history.run(new AddTickets(cart, "rock-25", 2));
        history.run(new ApplyPromo(cart, 10));
        assertThat(history.labels()).containsExactly("ajouter 2 × rock-25", "promo 10 %");

        assertThat(history.undo()).contains("promo 10 %");
        assertThat(cart.discountPercent).isZero();
        assertThat(history.undo()).contains("ajouter 2 × rock-25");
        assertThat(cart.lines).isEmpty();
        assertThat(history.undo()).isEmpty();
    }

    @Test
    void uneCommandeGardeLEtatNecessaireASonAnnulation() {
        var cart = new Cart();
        var history = new History();
        history.run(new ApplyPromo(cart, 10));
        history.run(new ApplyPromo(cart, 25));
        history.undo();
        assertThat(cart.discountPercent).isEqualTo(10);
    }
}

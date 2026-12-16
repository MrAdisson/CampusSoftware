package patterns.gof_behavioral.state;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import patterns.gof_behavioral.state.Orders.Order;

class OrdersTest {
    @Test
    void leMemeAppelFaitDesChosesDifferentesSelonLEtat() {
        var paid = new Order();
        paid.pay();
        paid.cancel();
        assertThat(paid.status()).isEqualTo("remboursée");

        var pending = new Order();
        pending.cancel();
        assertThat(pending.status()).isEqualTo("annulée");
    }

    @Test
    void lesTransitionsInterditesSontRefusees() {
        var order = new Order();
        assertThatThrownBy(order::scan).hasMessage("scan impossible : commande en attente");
        order.pay();
        order.scan();
        assertThat(order.status()).isEqualTo("utilisée");
        assertThatThrownBy(order::cancel).hasMessage("annulation impossible : commande utilisée");
        assertThat(order.status()).isEqualTo("utilisée"); // un refus ne change pas l'état
    }
}

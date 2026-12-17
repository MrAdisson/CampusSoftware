package patterns.principles.law_of_demeter;

import static org.assertj.core.api.Assertions.assertThat;
import static patterns.principles.law_of_demeter.Reminders.*;

import java.util.List;
import org.junit.jupiter.api.Test;

class RemindersTest {
    @Test
    void sansContactDesigneLeRappelVaALAcheteur() {
        assertThat(reminder(new Order("rock-25", new Customer("ana@example.com", null))))
                .isEqualTo("ana@example.com : rappel pour rock-25");
    }

    @Test
    void avantLAppelantNavigueEtIgnoreLeContactDesigne() {
        var lea = new OpenCustomer(new Contact("lea@example.com"), null);
        var order = new OpenOrder("rock-25", new OpenCustomer(new Contact("ce@example.com"), lea));
        assertThat(reminderBefore(order)).isEqualTo("ce@example.com : rappel pour rock-25");
    }

    @Test
    void apresLaRegleEstDansCustomer() {
        var customer = new Customer("ce@example.com", new Customer("lea@example.com", null));
        assertThat(reminder(new Order("rock-25", customer))).isEqualTo("lea@example.com : rappel pour rock-25");
    }

    @Test
    void uneChaineDeTransformationsNEstPasUneViolation() {
        var tickets = List.of(new Ticket("B12", false), new Ticket("B13", true), new Ticket("B14", false));
        assertThat(seatList(tickets)).isEqualTo("B12, B14");
    }
}

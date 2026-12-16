package patterns.gof_structural.bridge;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import patterns.gof_structural.bridge.Notifications.*;

class NotificationsTest {
    @Test
    void touteNotificationPasseParToutCanal() {
        assertThat(new EventReminder(new SmsChannel(), "Jazz au parc", 2).send("+33600"))
                .isEqualTo("sms → +33600 : Jazz au parc commence dans 2 h.");
        assertThat(new OrderConfirmation(new EmailChannel(), "o-42", 2).send("ana@example.com"))
                .contains("Présentez le QR code");
    }

    @Test
    void lAbstractionSAppuieSurLesPrimitivesDuCanal() {
        String text = new OrderConfirmation(new SmsChannel(), "o-42", 2).send("+33600").replace("sms → +33600 : ", "");
        assertThat(text).hasSize(40).endsWith("…");
    }
}

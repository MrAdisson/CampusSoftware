package patterns.principles.solid_dip;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.principles.solid_dip.Reminders.Booking;
import patterns.principles.solid_dip.SmtpClient.Mail;

class RemindersTest {

    private final List<Booking> bookings = List.of(
            new Booking("ana@example.com", "Rock", 1), new Booking("bob@example.com", "Jazz", 5));

    @Test
    void leDetailEnvoieLeRappelParEmail() {
        var smtp = new SmtpClient();
        Reminders.sendReminders(bookings, new SmtpReminders(smtp));
        assertThat(smtp.sent())
                .containsExactly(new Mail("ana@example.com", "C’est demain !", "<p>À demain : Rock</p>"));
    }

    @Test
    void laRegleSeTesteSansEmailNiHtml() {
        var reminded = new ArrayList<String>();
        Reminders.sendReminders(bookings, b -> reminded.add(b.event()));
        assertThat(reminded).containsExactly("Rock");
    }
}

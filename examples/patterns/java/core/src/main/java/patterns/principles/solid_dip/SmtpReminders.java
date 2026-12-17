package patterns.principles.solid_dip;

// #region detail
import patterns.principles.solid_dip.Reminders.Booking; // le détail connaît la règle
import patterns.principles.solid_dip.Reminders.ReminderSender;

public record SmtpReminders(SmtpClient smtp) implements ReminderSender {
    @Override
    public void remind(Booking booking) {
        smtp.send(booking.email(), "C’est demain !", "<p>À demain : " + booking.event() + "</p>");
    }
}
// #endregion detail

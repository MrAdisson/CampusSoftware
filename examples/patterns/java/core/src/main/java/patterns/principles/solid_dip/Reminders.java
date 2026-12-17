package patterns.principles.solid_dip;

import java.util.List;

/**
 * Inversion des dépendances · Billetterie : rappeler un événement la veille.
 * Ce fichier est la règle métier. Il ne connaît aucun moyen d'envoi.
 */
public final class Reminders {
    private Reminders() {}

    // #region policy
    public record Booking(String email, String event, int daysLeft) {}

    /** Déclaré ici, par celui qui en a besoin, et avec ses mots. */
    @FunctionalInterface
    public interface ReminderSender {
        void remind(Booking booking);
    }

    /** La règle : un rappel, la veille. */
    public static void sendReminders(List<Booking> bookings, ReminderSender sender) {
        bookings.stream().filter(b -> b.daysLeft() == 1).forEach(sender::remind);
    }
    // #endregion policy
}

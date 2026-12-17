package patterns.principles.solid_dip;

import java.util.ArrayList;
import java.util.List;

/** Tient lieu de bibliothèque d'envoi : garde les messages au lieu de les envoyer. */
public final class SmtpClient {
    public record Mail(String to, String subject, String html) {}

    private final List<Mail> sent = new ArrayList<>();

    public void send(String to, String subject, String html) {
        sent.add(new Mail(to, subject, html));
    }

    public List<Mail> sent() {
        return List.copyOf(sent);
    }
}

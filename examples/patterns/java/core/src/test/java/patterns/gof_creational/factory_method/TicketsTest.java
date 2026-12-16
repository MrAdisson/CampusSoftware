package patterns.gof_creational.factory_method;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_creational.factory_method.Tickets.*;

class TicketsTest {
    private final Seat ada = new Seat("jazz-2027", "B", 12, "Ada");
    private final Seat alan = new Seat("jazz-2027", "B", 13, "Alan");

    @Test
    void chaqueSousClasseCreeSonBillet() {
        assertThat(new PdfIssuer().issue(List.of(ada, alan))).extracting(Ticket::format).containsExactly("pdf", "pdf");
        assertThat(new WalletIssuer().issue(List.of(ada))).extracting(Ticket::format).containsExactly("wallet");
    }

    @Test
    void logiqueDEmissionPartagee() {
        var mixed = List.of(ada, new Seat("rock-2027", "A", 1, "Grace"));
        assertThatThrownBy(() -> new WalletIssuer().issue(mixed)).hasMessageContaining("un seul événement");
    }

    @Test
    void nouveauFormatSansModifierLeCreateur() {
        TicketIssuer sms = new TicketIssuer() {
            @Override
            protected Ticket createTicket(Seat seat) {
                return new Ticket() {
                    public String format() { return "sms"; }
                    public String render() { return "Billet " + seat.row() + seat.number(); }
                };
            }
        };
        assertThat(sms.issue(List.of(ada))).extracting(Ticket::render).containsExactly("Billet B12");
    }

    @Test
    void varianteFonctionnelleAvecReferenceDeConstructeur() {
        assertThat(new Issuer(WalletPass::new).issue(List.of(ada))).extracting(Ticket::format).containsExactly("wallet");
        assertThat(new Issuer(PdfTicket::new).issue(List.of(alan)))
                .extracting(Ticket::render)
                .containsExactly("PDF · jazz-2027 · rang B, place 13 · Alan");
    }
}

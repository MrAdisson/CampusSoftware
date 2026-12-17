package patterns.principles.solid_srp;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.principles.solid_srp.EventReports.EventReport;
import patterns.principles.solid_srp.EventReports.Headcount;
import patterns.principles.solid_srp.EventReports.Payout;
import patterns.principles.solid_srp.EventReports.Status;
import patterns.principles.solid_srp.EventReports.Ticket;

class EventReportsTest {

    private final List<Ticket> tickets = List.of(
            new Ticket(4500, Status.VALID),
            new Ticket(4500, Status.VALID),
            new Ticket(4500, Status.LATE_CANCELLED),
            new Ticket(4500, Status.CANCELLED));

    @Test
    void avantLaRegleDeLaComptabiliteFausseLeChiffreDeLAccueil() {
        var report = new EventReport(tickets);
        assertThat(report.payout()).isEqualTo(13500); // juste : l'annulation tardive reste due
        assertThat(report.headcount()).isEqualTo(3); // faux : seules 2 personnes viendront
    }

    @Test
    void apresChaqueServiceASaRegle() {
        assertThat(Payout.of(tickets)).isEqualTo(13500);
        assertThat(Headcount.of(tickets)).isEqualTo(2);
    }
}

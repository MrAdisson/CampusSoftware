package patterns.gof_structural.proxy;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_structural.proxy.Events.*;

class EventsTest {
    @Test
    void protectionTransmetOuRefuse() {
        var real = new RealEventAdmin();
        assertThat(new GuardedEventAdmin(real, new User("Léa", Role.ORGANIZER)).cancel("rock-25"))
                .isEqualTo("rock-25 annulé");
        assertThatThrownBy(() -> new GuardedEventAdmin(real, new User("Tom", Role.STAFF)).cancel("jazz-26"))
                .isInstanceOf(SecurityException.class);
        assertThat(real.cancelled).containsExactly("rock-25");
    }

    @Test
    void virtuelChargeAuPremierAppelSeulement() {
        LoadedSeatMap.loads = 0;
        SeatMap map = new LazySeatMap("zenith");
        assertThat(LoadedSeatMap.loads).isZero();
        assertThat(map.free("balcon")).isEqualTo(80);
        map.free("fosse");
        assertThat(LoadedSeatMap.loads).isEqualTo(1);
    }

    @Test
    void proxyDynamiqueDuJdk() {
        List<String> log = new ArrayList<>();
        EventAdmin admin = Events.logging(EventAdmin.class, new RealEventAdmin(), log);
        assertThat(admin.cancel("rock-25")).isEqualTo("rock-25 annulé");
        assertThat(log).containsExactly("cancel");
    }
}

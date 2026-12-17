package snippets.discriminated_unions;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class RoomSearchTest {
    @Test
    void eachStateUsesItsOwnData() {
        assertThat(RoomSearch.describe(new RoomSearch.Success(List.of("204", "310")))).startsWith("2");
        assertThat(RoomSearch.describe(new RoomSearch.Failure("timeout"))).contains("timeout");
    }
}

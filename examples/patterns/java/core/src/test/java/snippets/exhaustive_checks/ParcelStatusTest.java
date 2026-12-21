package snippets.exhaustive_checks;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Arrays;
import org.junit.jupiter.api.Test;

class ParcelStatusTest {
    @Test
    void onlyAParcelInPreparationCanChangeAddress() {
        assertThat(Arrays.stream(ParcelStatus.values()).filter(ParcelStatus::canChangeAddress))
                .containsExactly(ParcelStatus.PREPARING);
    }
}

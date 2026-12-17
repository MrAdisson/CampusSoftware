package snippets.static_factory;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

import org.junit.jupiter.api.Test;

class TemperatureTest {
    @Test
    void namesRemoveTheAmbiguity() {
        assertThat(Temperature.ofFahrenheit(70).celsius()).isCloseTo(21.1, within(0.05));
        assertThat(Temperature.parse("21C").celsius()).isEqualTo(21);
        assertThat(Temperature.parse("212F").celsius()).isEqualTo(100);
    }

    @Test
    void creationRejectsInvalidValues() {
        assertThatThrownBy(() -> Temperature.ofCelsius(-300)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> Temperature.parse("21K")).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void canReuseAnInstanceAndHidesItsConstructor() {
        assertThat(Temperature.frostProtection()).isSameAs(Temperature.frostProtection());
        assertThat(Temperature.class.getConstructors()).isEmpty();
    }

    @Test
    void integerValueOfCachesSmallValues() {
        assertThat(Integer.valueOf(127)).isSameAs(Integer.valueOf(127));
    }
}

package snippets.records;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;

class DeliverySlotTest {
    private static final LocalDate MONDAY = LocalDate.of(2026, 3, 2);

    private static DeliverySlot slot(int from, int to) {
        return new DeliverySlot(MONDAY, LocalTime.of(from, 0), LocalTime.of(to, 0));
    }

    @Test
    void generatesAccessorsEqualsHashCodeAndToString() {
        DeliverySlot slot = slot(18, 20);
        assertThat(slot.start()).isEqualTo(LocalTime.of(18, 0));
        assertThat(slot).isEqualTo(slot(18, 20)).hasSameHashCodeAs(slot(18, 20));
        assertThat(slot).isNotSameAs(slot(18, 20));
        assertThat(slot.toString()).isEqualTo("DeliverySlot[day=2026-03-02, start=18:00, end=20:00]");
    }

    @Test
    void compactConstructorRejectsInvalidSlots() {
        assertThatThrownBy(() -> slot(20, 18)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> slot(18, 18)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new DeliverySlot(null, LocalTime.NOON, LocalTime.MIDNIGHT))
                .isInstanceOf(NullPointerException.class);
    }

    @Test
    void addsBehaviourDerivedFromItsComponents() {
        assertThat(slot(18, 20).length()).isEqualTo(Duration.ofHours(2));
        assertThat(slot(18, 20).overlaps(slot(19, 21))).isTrue();
        assertThat(slot(18, 20).overlaps(slot(20, 22))).isFalse();
    }

    @Test
    void withEndReturnsACopyAndKeepsTheOriginal() {
        DeliverySlot original = slot(18, 20);
        DeliverySlot longer = original.withEnd(LocalTime.of(21, 0));
        assertThat(longer).isEqualTo(slot(18, 21));
        assertThat(original).isEqualTo(slot(18, 20));
    }

    @Test
    void validationAlsoAppliesToCopies() {
        assertThatThrownBy(() -> slot(18, 20).withEnd(LocalTime.of(17, 0)))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void isFinalAndExtendsRecord() {
        assertThat(DeliverySlot.class.isRecord()).isTrue();
        assertThat(java.lang.reflect.Modifier.isFinal(DeliverySlot.class.getModifiers())).isTrue();
        assertThat(DeliverySlot.class.getSuperclass()).isEqualTo(Record.class);
    }

    @Test
    void canBeDeconstructedWithARecordPattern() {
        Object value = slot(18, 20);
        String label = value instanceof DeliverySlot(var day, var start, var end)
                ? day.getDayOfWeek() + " " + start + "-" + end
                : "?";
        assertThat(label).isEqualTo("MONDAY 18:00-20:00");
    }
}

package patterns.gof_behavioral.memento;

import static org.assertj.core.api.Assertions.assertThat;

import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

class RoomDraftTest {
    private static RoomDraft draftWithPrices() {
        var draft = new RoomDraft();
        draft.setPrice("orchestre", 4500);
        draft.setPrice("balcon", 2990);
        return draft;
    }

    @Test
    void revientALEtatExactDeLaPhoto() {
        var draft = draftWithPrices();
        var points = new RestorePoints(draft, 20);
        points.save("avant la hausse");
        draft.raisePrices(10);
        draft.blockSeat("A1");
        assertThat(draft.prices()).isEqualTo(Map.of("orchestre", 5000, "balcon", 3300));

        assertThat(points.undo()).contains("avant la hausse");
        assertThat(draft.prices()).isEqualTo(Map.of("orchestre", 4500, "balcon", 2990));
        assertThat(draft.blocked()).isEmpty();
        assertThat(points.undo()).isEmpty();
    }

    @Test
    void laHausseArrondieNeSInversePas() {
        var draft = new RoomDraft();
        draft.setPrice("orchestre", 4500);
        draft.setPrice("loge", 4540);
        draft.raisePrices(10);
        assertThat(draft.prices().values()).containsExactly(5000, 5000);
    }

    @Test
    void laPhotoNExposeQueSonNom() {
        assertThat(RoomDraft.Snapshot.class.getDeclaredMethods())
                .filteredOn(m -> !Modifier.isPrivate(m.getModifiers()) && !m.isSynthetic())
                .extracting(Method::getName).containsExactly("label");
        assertThat(RoomDraft.Snapshot.class.getDeclaredFields())
                .allMatch(f -> Modifier.isPrivate(f.getModifiers()) && Modifier.isFinal(f.getModifiers()));
        assertThat(RoomDraft.Snapshot.class.getConstructors()).isEmpty();
    }

    @Test
    void laPhotoPartageCeQuiNAPasChange() {
        var draft = draftWithPrices();
        var prices = draft.prices();
        var blocked = draft.blocked();
        draft.save("v1");
        assertThat(draft.prices()).isSameAs(prices); // prendre la photo ne copie rien
        draft.setPrice("balcon", 3300);
        assertThat(draft.prices()).isNotSameAs(prices); // seuls les prix sont copiés
        assertThat(draft.blocked()).isSameAs(blocked);
    }

    @Test
    void lHistoriqueEstBorne() {
        var points = new RestorePoints(new RoomDraft(), 2);
        Stream.of("a", "b", "c").forEach(points::save);
        assertThat(points.labels()).isEqualTo(List.of("b", "c"));
    }
}

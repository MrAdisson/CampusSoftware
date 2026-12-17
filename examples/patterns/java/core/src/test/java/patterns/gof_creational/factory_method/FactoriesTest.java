package patterns.gof_creational.factory_method;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.SequencedMap;
import org.junit.jupiter.api.Test;
import patterns.gof_creational.factory_method.Factories.*;

class FactoriesTest {
    private static SequencedMap<String, String> row(String id, String email) {
        var r = new LinkedHashMap<String, String>();
        r.put("id", id);
        r.put("email", email);
        return r;
    }

    @Test
    void lUrlChoisitLImplementationEtLeCodeNeChangePas() {
        for (String url : List.of("postgres://db.local/app", "mongodb://db.local/app", "memory://")) {
            var db = Factories.createDatabase(url);
            assertThat(url).startsWith(db.kind());
            var users = new UserRepository(db);
            users.add("u1", "ada@example.com");
            assertThat(users.exists("u1")).isTrue();
        }
        assertThatThrownBy(() -> Factories.createDatabase("oracle://db")).hasMessage("Base inconnue : oracle");
    }

    @Test
    void chaqueFormatCreeSonWriter() {
        var rows = List.of(row("u1", "ada@example.com"), row("u2", "alan@example.com"));
        assertThat(new CsvExporter().export(rows)).isEqualTo("id,email\nu1,ada@example.com\nu2,alan@example.com");
        Writer counting = new Writer() {
            int n;

            public void write(SequencedMap<String, String> r) { n++; }

            public String done() { return n + " lignes"; }
        };
        assertThat(Factories.exportRows(rows, () -> counting)).isEqualTo("2 lignes");
    }
}

package snippets.plugin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.Test;

class ExportersTest {
    @Test
    void decouvreLePluginDeclare() {
        var exporter = Exporters.byFormat("fec");
        assertThat(exporter.export(List.of(new AccountingExporter.Entry("706", 36_000)))).isEqualTo("706|36000");
    }

    @Test
    void unFormatInconnuListeLesPluginsInstalles() {
        assertThatThrownBy(() -> Exporters.byFormat("sage")).hasMessageContaining("[fec]");
    }
}

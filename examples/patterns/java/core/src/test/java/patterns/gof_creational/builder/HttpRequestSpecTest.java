package patterns.gof_creational.builder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class HttpRequestSpecTest {
    @Test
    void valeursNommeesEnTetesAccumulesValeursParDefaut() {
        var req = HttpRequestSpec.newBuilder("https://api.example.com/orders")
                .header("Authorization", "Bearer t0k3n")
                .header("Accept", "application/json")
                .post("{\"id\":\"o-1\"}")
                .timeout(5_000)
                .build();
        assertThat(req.method()).isEqualTo("POST");
        assertThat(req.headers()).containsEntry("accept", "application/json").hasSize(2);
        assertThat(req.timeoutMs()).isEqualTo(5_000);
        assertThat(HttpRequestSpec.newBuilder("https://example.com").build().method()).isEqualTo("GET");
    }

    @Test
    void buildRefuseUneRequeteInvalideEtLObjetEstImmuable() {
        assertThatThrownBy(() -> HttpRequestSpec.newBuilder("example.com").build()).hasMessageContaining("URL invalide");
        var req = HttpRequestSpec.newBuilder("https://example.com").header("a", "b").build();
        assertThatThrownBy(() -> req.headers().put("x", "y")).isInstanceOf(UnsupportedOperationException.class);
    }
}

package patterns.gof_creational.builder;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

// #region builder
/**
 * Builder · une requête HTTP, à la manière d'Effective Java (et de java.net.http.HttpRequest) :
 * un record immuable, un builder imbriqué, une validation dans build().
 */
public record HttpRequestSpec(String url, String method, Map<String, String> headers, Optional<String> body, int timeoutMs) {

    public static Builder newBuilder(String url) {
        return new Builder(url);
    }

    public static final class Builder {
        private final String url;
        private String method = "GET";
        private final Map<String, String> headers = new LinkedHashMap<>();
        private String body;
        private int timeoutMs = 30_000;

        private Builder(String url) { this.url = url; }

        public Builder post(String body) {
            this.method = "POST";
            this.body = body;
            return this;
        }

        public Builder header(String name, String value) {
            headers.put(name.toLowerCase(), value); // les en-têtes s'accumulent
            return this;
        }

        public Builder timeout(int ms) {
            this.timeoutMs = ms;
            return this;
        }

        /** Tout est vérifié ici, d'un coup : aucune requête à moitié valide ne sort. */
        public HttpRequestSpec build() {
            if (!url.matches("https?://.+")) throw new IllegalStateException("URL invalide : " + url);
            if (timeoutMs <= 0) throw new IllegalStateException("délai invalide");
            return new HttpRequestSpec(url, method, Map.copyOf(headers), Optional.ofNullable(body), timeoutMs);
        }
    }
}
// #endregion builder

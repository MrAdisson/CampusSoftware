package patterns.gof_creational.factory_method;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.SequencedMap;
import java.util.function.Supplier;

/**
 * Factory · deux cas réels.
 * 1. Fabrique simple : l'URL de connexion choisit l'implémentation de base de données
 *    (le principe de DriverManager.getConnection en JDBC).
 * 2. Factory Method (GoF) : un export commun, dont chaque format crée son propre « writer ».
 */
public final class Factories {
    private Factories() {}

    // #region products
    /** Ce dont le code de l'application a besoin. Il ne connaît que ce contrat. */
    public interface Database {
        String kind();

        void save(String collection, String id, Map<String, String> doc);

        Optional<Map<String, String>> find(String collection, String id);
    }

    /** Faux pilotes, en mémoire, pour que l'exemple tourne sans serveur. */
    record Store(String kind, Map<String, Map<String, String>> data) implements Database {
        Store(String kind) { this(kind, new HashMap<>()); }

        public void save(String collection, String id, Map<String, String> doc) { data.put(collection + "/" + id, doc); }

        public Optional<Map<String, String>> find(String collection, String id) {
            return Optional.ofNullable(data.get(collection + "/" + id));
        }
    }
    // #endregion products

    // #region simple-factory
    /** Le seul endroit qui connaît les implémentations. Changer de base = changer d'URL. */
    public static Database createDatabase(String url) {
        String scheme = url.split("://")[0];
        return switch (scheme) {
            case "postgres" -> new Store("postgres"); // new PostgresDatabase(url) en vrai
            case "mongodb" -> new Store("mongodb");
            case "memory" -> new Store("memory"); // pour les tests
            default -> throw new IllegalArgumentException("Base inconnue : " + scheme);
        };
    }

    /** Le reste de l'application ne voit que Database. */
    public record UserRepository(Database db) {
        public void add(String id, String email) { db.save("users", id, Map.of("email", email)); }

        public boolean exists(String id) { return db.find("users", id).isPresent(); }
    }

    // var users = new UserRepository(createDatabase(System.getenv("DATABASE_URL")));
    // #endregion simple-factory

    // #region factory-method
    public interface Writer {
        void write(SequencedMap<String, String> row);

        String done();
    }

    /** Le code commun : il a besoin d'un writer, mais laisse la sous-classe dire lequel. */
    public abstract static class Exporter {
        public final String export(List<SequencedMap<String, String>> rows) {
            Writer writer = createWriter(); // ← la factory method
            rows.forEach(writer::write);
            return writer.done();
        }

        protected abstract Writer createWriter();
    }

    public static final class CsvExporter extends Exporter {
        protected Writer createWriter() {
            List<String> lines = new ArrayList<>();
            return new Writer() {
                public void write(SequencedMap<String, String> row) {
                    if (lines.isEmpty()) lines.add(String.join(",", row.keySet()));
                    lines.add(String.join(",", row.values()));
                }

                public String done() { return String.join("\n", lines); }
            };
        }
    }
    // #endregion factory-method

    // #region functional
    /** Sans héritage : la fabrique est un paramètre, ici un Supplier. */
    public static String exportRows(List<SequencedMap<String, String>> rows, Supplier<Writer> createWriter) {
        Writer writer = createWriter.get();
        rows.forEach(writer::write);
        return writer.done();
    }
    // #endregion functional
}

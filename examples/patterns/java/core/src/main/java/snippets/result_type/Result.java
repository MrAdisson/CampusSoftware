// Généré depuis la fiche patterns/modern/result-type (bloc « Result.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.result_type;

import java.util.function.Function;

public sealed interface Result<T, E> {
    record Ok<T, E>(T value) implements Result<T, E> {}

    record Err<T, E>(E error) implements Result<T, E> {}

    /** Applique l'étape suivante en cas de réussite ; laisse passer l'échec tel quel. */
    default <U> Result<U, E> flatMap(Function<T, Result<U, E>> next) {
        return switch (this) {
            case Ok<T, E>(T value) -> next.apply(value);
            case Err<T, E>(E error) -> new Err<>(error);
        };
    }
}

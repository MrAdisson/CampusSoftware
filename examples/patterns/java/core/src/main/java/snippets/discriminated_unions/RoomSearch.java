// Généré depuis la fiche patterns/idioms-ts/discriminated-unions (bloc « RoomSearch.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.discriminated_unions;

import java.util.List;

public sealed interface RoomSearch {
    record Idle() implements RoomSearch {}

    record Loading() implements RoomSearch {}

    record Success(List<String> rooms) implements RoomSearch {}

    record Failure(String message) implements RoomSearch {}

    static String describe(RoomSearch search) {
        return switch (search) { // sans `default` : un cas oublié ne compile pas
            case Idle() -> "Choisissez vos dates";
            case Loading() -> "Recherche en cours…";
            case Success(var rooms) -> rooms.size() + " chambre(s) libre(s)";
            case Failure(var message) -> "Recherche impossible : " + message;
        };
    }
}

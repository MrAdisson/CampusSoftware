package patterns.gof_creational.builder;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Builder · Billetterie : créer la fiche d'un événement (lieu, date, capacité, tarifs…).
 * Forme popularisée par Effective Java (item 2) : un objet immuable, un builder imbriqué.
 */
// #region builder
public record EventListing(
        String title, String venue, Instant startsAt, int capacity,
        List<PriceTier> tiers, int minAge, List<String> tags) {

    public record PriceTier(String name, long price) {}

    public static Builder builder(String title) {
        return new Builder(title);
    }

    public static final class Builder {
        private final String title;
        private String venue;
        private Instant startsAt;
        private Integer capacity;
        private final List<PriceTier> tiers = new ArrayList<>();
        private int minAge = 0;
        private final List<String> tags = new ArrayList<>();

        private Builder(String title) { this.title = title; }

        public Builder at(String venue) { this.venue = venue; return this; }
        public Builder on(Instant startsAt) { this.startsAt = startsAt; return this; }
        public Builder seats(int capacity) { this.capacity = capacity; return this; }
        public Builder tier(String name, long price) { tiers.add(new PriceTier(name, price)); return this; }
        public Builder adultsOnly() { this.minAge = 18; return this; }
        public Builder tagged(String... more) { tags.addAll(List.of(more)); return this; }

        /** La validation a lieu une fois, ici : un EventListing invalide ne peut pas exister. */
        public EventListing build() {
            if (venue == null || startsAt == null || capacity == null)
                throw new IllegalStateException("Lieu, date et capacité sont obligatoires");
            if (capacity <= 0) throw new IllegalStateException("La capacité doit être positive");
            if (tiers.isEmpty()) throw new IllegalStateException("Il faut au moins un tarif");
            return new EventListing(title, venue, startsAt, capacity, List.copyOf(tiers), minAge, List.copyOf(tags));
        }
    }
}
// #endregion builder

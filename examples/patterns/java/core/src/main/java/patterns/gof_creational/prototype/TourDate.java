package patterns.gof_creational.prototype;

import java.util.List;

/**
 * Prototype · Billetterie : dupliquer un événement existant pour créer la date suivante
 * d'une tournée. Effective Java (item 13) déconseille Cloneable et clone() :
 * on préfère un objet immuable et des méthodes de copie (« withers »).
 */
// #region prototype
public record TourDate(String city, String date, int capacity, List<PriceTier> tiers, List<String> tags) {

    public record PriceTier(String name, long price) {}

    public TourDate {
        tiers = List.copyOf(tiers); // copies défensives : la liste ne pourra plus changer
        tags = List.copyOf(tags);
    }

    // Chaque « wither » rend une copie modifiée. Les listes immuables peuvent être
    // partagées sans risque entre l'original et la copie : pas besoin de copie profonde.
    public TourDate withCity(String city) { return new TourDate(city, date, capacity, tiers, tags); }

    public TourDate withDate(String date) { return new TourDate(city, date, capacity, tiers, tags); }

    public TourDate withCapacity(int capacity) { return new TourDate(city, date, capacity, tiers, tags); }
}
// #endregion prototype

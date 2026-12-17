// Généré depuis la fiche patterns/idioms-java/static-factory (bloc « Temperature.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.static_factory;

public final class Temperature {
    private static final Temperature FROST_PROTECTION = new Temperature(7);

    private final double celsius;

    private Temperature(double celsius) { // privé : on passe forcément par un nom
        if (celsius < -273.15) throw new IllegalArgumentException("sous le zéro absolu : " + celsius);
        this.celsius = celsius;
    }

    public static Temperature ofCelsius(double degrees) {
        return new Temperature(degrees);
    }

    public static Temperature ofFahrenheit(double degrees) {
        return new Temperature((degrees - 32) * 5 / 9);
    }

    /** Lit « 21C » ou « 70F », le format des capteurs. */
    public static Temperature parse(String text) {
        double degrees = Double.parseDouble(text.substring(0, text.length() - 1));
        return switch (text.charAt(text.length() - 1)) {
            case 'C' -> ofCelsius(degrees);
            case 'F' -> ofFahrenheit(degrees);
            default -> throw new IllegalArgumentException("unité inconnue : " + text);
        };
    }

    public static Temperature frostProtection() {
        return FROST_PROTECTION; // toujours le même objet : il est immuable
    }

    public double celsius() {
        return celsius;
    }
}

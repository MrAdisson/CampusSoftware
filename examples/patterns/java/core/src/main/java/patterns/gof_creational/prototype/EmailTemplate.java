package patterns.gof_creational.prototype;

import java.util.List;

/**
 * Prototype · le bouton « Dupliquer » sur un modèle d'e-mail.
 * Effective Java (item 13) déconseille Cloneable et clone() :
 * on préfère un objet immuable et des méthodes de copie (« withers »).
 */
// #region prototype
public record EmailTemplate(String name, String subject, List<Block> blocks, List<String> tags) {

    public record Block(String kind, String content) {}

    public EmailTemplate {
        blocks = List.copyOf(blocks); // copies défensives : la liste ne pourra plus changer
        tags = List.copyOf(tags);
    }

    // Chaque « wither » rend une copie modifiée. Les listes immuables peuvent être
    // partagées sans risque entre l'original et la copie : pas besoin de copie profonde.
    public EmailTemplate withName(String name) { return new EmailTemplate(name, subject, blocks, tags); }

    public EmailTemplate withSubject(String subject) { return new EmailTemplate(name, subject, blocks, tags); }
}
// #endregion prototype

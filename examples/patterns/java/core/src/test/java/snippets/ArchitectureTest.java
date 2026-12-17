// Généré depuis la fiche decide/methode/fitness-functions (bloc « ArchitectureTest.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.Test;

class ArchitectureTest {
    private final JavaClasses classes = new ClassFileImporter().importPackages("snippets");

    @Test
    void lesValeursNeDependentDAucuneAutrePartieDuModele() {
        noClasses().that().resideInAPackage("..value_object..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("..entity..", "..repository..", "..aggregate..")
            .check(classes);
    }

    @Test
    void leModeleNeDependPasDeSpring() {
        noClasses().that().resideInAnyPackage("..entity..", "..value_object..", "..aggregate..")
            .should().dependOnClassesThat().resideInAPackage("org.springframework..")
            .check(classes);
    }
}
